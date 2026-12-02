import { getDb } from './connection';
import { resolveSubscriptionEntitlements } from './entitlements';
import { PROGRAMMING_PRICING } from '@/features/billing/data/pricingPlans';
import { parseJsonStringArray, type VoucherRecord } from './schema';
import { getUserById } from './users';

/**
 * Atomic voucher redemption transaction inside BEGIN IMMEDIATE:
 * verifies user existence, active voucher, usage cap, single-redemption,
 * and updates vouchers, voucher_redemptions, users, and progress atomically.
 */
export function redeemVoucherTransaction(
  code: string,
  userId: string,
  studentGradeId: string,
  requestedUnitId?: string,
): {
  success: boolean;
  userId?: string;
  status?: number;
  error?: string;
  message?: string;
  newSubscriptionType?: 'unit' | 'term';
  newUnits?: string[];
} {
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();
  const now = Date.now();

  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const user = getUserById(userId);
    if (!user) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 404,
        error: 'user_not_found',
        message: 'الحساب غير موجود. يرجى تسجيل الدخول بحساب صالح.',
      };
    }

    const voucher = db.prepare('SELECT * FROM vouchers WHERE code = ?').get(cleanCode) as
      VoucherRecord | undefined;

    if (!voucher || !voucher.is_active || voucher.used_count >= voucher.max_uses) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'invalid_code',
        message: 'كود الشحن المدخل غير صالح أو منتهي الصلاحية.',
      };
    }

    const alreadyRedeemed = db
      .prepare('SELECT id FROM voucher_redemptions WHERE voucher_code = ? AND user_id = ?')
      .get(cleanCode, user.id);
    if (alreadyRedeemed) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'already_redeemed',
        message: 'تم استخدام كود الشحن هذا مسبقاً في حسابك.',
      };
    }

    const effectiveGradeId = user.grade_id || studentGradeId || 'grade-1';
    if (voucher.grade_id && voucher.grade_id !== effectiveGradeId) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'grade_mismatch',
        message: 'كود الشحن هذا مخصص لصف دراسي مختلف عن صف حسابك.',
      };
    }

    const voucherUnits = parseJsonStringArray(voucher.unit_ids);
    // A bundle voucher stores the bundle id; expand it to its tracks so
    // the allowed-units check below compares tracks against tracks.
    const expandedVoucherUnits =
      voucherUnits.includes(PROGRAMMING_PRICING.bundlePlan.id)
        ? Array.from(
            new Set(
              voucherUnits.flatMap((id) =>
                id === PROGRAMMING_PRICING.bundlePlan.id
                  ? PROGRAMMING_PRICING.bundlePlan.trackIds
                  : [id],
              ),
            ),
          )
        : voucherUnits;
    // The bundle id expands to its four tracks; a single requested id
    // stays a one-element list.
    const requestedUnitIds =
      requestedUnitId === PROGRAMMING_PRICING.bundlePlan.id
        ? [...PROGRAMMING_PRICING.bundlePlan.trackIds]
        : requestedUnitId
          ? [requestedUnitId]
          : [];

    // A requested unit must be one the voucher itself allows: a unit
    // voucher with a unit list only grants its listed units.
    if (
      voucher.plan === 'unit' &&
      expandedVoucherUnits.length > 0 &&
      requestedUnitIds.length > 0 &&
      !requestedUnitIds.every((id) => expandedVoucherUnits.includes(id))
    ) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'unit_not_allowed',
        message: 'كود الشحن هذا لا يشمل الوحدة المطلوبة.',
      };
    }

    const resolved = resolveSubscriptionEntitlements({
      gradeId: effectiveGradeId,
      currentType: user.subscription_type,
      currentUnits: parseJsonStringArray(user.subscribed_unit_ids),
      grantedPlan: voucher.plan === 'term' ? 'term' : 'unit',
      // A voucher with no unit list grants the requested unit(s) (this is
      // how a generic unit voucher redeems a single track or the bundle).
      grantedUnitIds: expandedVoucherUnits.length > 0 ? expandedVoucherUnits : requestedUnitIds,
      requestedUnitId,
    });

    if (!resolved.ok) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: resolved.error,
        message: resolved.message,
      };
    }

    const voucherUpdate = db
      .prepare(
        `UPDATE vouchers
         SET used_count = used_count + 1
         WHERE code = ? AND used_count < max_uses AND is_active = 1`,
      )
      .run(cleanCode);

    if (voucherUpdate.changes !== 1) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'invalid_code',
        message: 'كود الشحن المدخل غير صالح أو استنفد الحد الأقصى للاستخدام.',
      };
    }

    db.prepare(
      `INSERT INTO voucher_redemptions (voucher_code, user_id, redeemed_at) VALUES (?, ?, ?)`,
    ).run(cleanCode, user.id, now);

    const unitsJson = JSON.stringify(resolved.finalUnits);
    db.prepare(
      `UPDATE users SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ? WHERE id = ?`,
    ).run(resolved.newSubscriptionType, unitsJson, now, user.id);

    // Upsert (never a bare UPDATE): a user without a progress row must still
    // end up with the granted subscription recorded.
    db.prepare(
      `INSERT INTO progress (user_id, selected_grade_id, subscription_type, subscribed_unit_ids, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         subscription_type = excluded.subscription_type,
         subscribed_unit_ids = excluded.subscribed_unit_ids,
         updated_at = excluded.updated_at`,
    ).run(
      user.id,
      effectiveGradeId,
      resolved.newSubscriptionType,
      unitsJson,
      now,
    );

    db.exec('COMMIT;');
    return {
      success: true,
      userId: user.id,
      newSubscriptionType: resolved.newSubscriptionType,
      newUnits: resolved.finalUnits,
      message: 'تم تفعيل كود الشحن بنجاح وإضافة الاشتراك لحسابك.',
    };
  } catch {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    return {
      success: false,
      status: 500,
      error: 'transaction_failed',
      message: 'حدث خطأ أثناء تفعيل كود الشحن. يرجى المحاولة مرة أخرى.',
    };
  }
}
