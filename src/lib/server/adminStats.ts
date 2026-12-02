import { getDb, listStudents } from './db';
import { getAdminEmails } from '@/lib/session';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';

/**
 * P1-B: All admin statistics are sourced from SQLite (the single source of truth).
 * This eliminates the data inconsistency between store.json and SQLite.
 */
export async function getAdminStats() {
  const db = getDb();

  // 1. Get all students from SQLite
  const allStudents = listStudents();
  const students = allStudents; // already filtered to role='student'

  const termSubs = students.filter((s) => s.subscriptionType === 'term').length;
  const unitSubs = students.filter((s) => s.subscriptionType === 'unit').length;
  const free = students.filter((s) => !s.subscriptionType || s.subscriptionType === 'none').length;

  // 2. Revenue from paid payment orders (4.6) — actual money collected.
  // Estimating revenue from current subscriptions x current prices was
  // wrong three ways: voucher grants counted as revenue, refunds were
  // never subtracted, and an admin price change rewrote history.
  const paidOrders = db
    .prepare(
      `SELECT user_id, grade_id, amount_piasters FROM payment_orders WHERE status = 'paid'`,
    )
    .all() as Array<{ user_id: string; grade_id: string; amount_piasters: number }>;
  const totalPaidPiasters = paidOrders.reduce(
    (sum, o) => sum + (Number(o.amount_piasters) || 0),
    0,
  );
  const revenue = totalPaidPiasters / 100;
  const paidStudents = new Set(paidOrders.map((o) => o.user_id)).size;

  // 3. Per-grade breakdown (subscription counts still come from the
  // students table; revenue per grade comes from the paid orders).
  const gradeSubs: Record<
    string,
    { students: number; term: number; unit: number; free: number; revenue: number }
  > = {};
  for (const gradeId of Object.keys(GRADE_PRICING)) {
    const inGrade = students.filter((s) => (s.gradeId || '') === gradeId);
    const gradeRevenue =
      paidOrders
        .filter((o) => o.grade_id === gradeId)
        .reduce((sum, o) => sum + (Number(o.amount_piasters) || 0), 0) / 100;
    gradeSubs[gradeId] = {
      students: inGrade.length,
      term: inGrade.filter((s) => s.subscriptionType === 'term').length,
      unit: inGrade.filter((s) => s.subscriptionType === 'unit').length,
      free: inGrade.filter((s) => !s.subscriptionType || s.subscriptionType === 'none').length,
      revenue: gradeRevenue,
    };
  }

  // 4. Per-item buyer counts
  const itemBreakdown: Record<string, Record<string, number>> = {};
  for (const [gradeId, gradePricing] of Object.entries(GRADE_PRICING)) {
    itemBreakdown[gradeId] = {};
    for (const item of gradePricing.individualItems) {
      itemBreakdown[gradeId][item.id] = students.filter(
        (s) => s.subscriptionType === 'unit' && (s.subscribedUnitIds || []).includes(item.id),
      ).length;
    }
  }

  // 5. By grade aggregation
  const byGrade = students.reduce<Record<string, number>>((acc, s) => {
    const key = s.gradeId || 'unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  // 6. Voucher redemptions from SQLite (not store.json)
  const voucherRedemptionCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM voucher_redemptions').get() as { cnt: number }
  ).cnt;

  // 7. Voucher usage details from SQLite
  const voucherRows = db
    .prepare('SELECT code, plan, is_active, used_count, max_uses FROM vouchers')
    .all() as Array<{
    code: string;
    plan: string;
    is_active: number;
    used_count: number;
    max_uses: number;
  }>;
  const voucherUsage: Record<
    string,
    { plan: string; isActive: boolean; usedCount: number; maxUses: number }
  > = {};
  for (const v of voucherRows) {
    voucherUsage[v.code] = {
      plan: v.plan,
      isActive: Boolean(v.is_active),
      usedCount: v.used_count,
      maxUses: v.max_uses,
    };
  }

  // 8. Admin count from env
  const admins = getAdminEmails().length;

  return {
    users: students.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      role: 'student' as const,
      gradeId: s.gradeId,
      studentPhone: s.studentPhone || undefined,
      parentPhone: s.parentPhone || undefined,
      subscriptionType: s.subscriptionType,
      subscribedUnitIds: s.subscribedUnitIds,
      createdAt: s.createdAt,
    })),
    stats: {
      students: students.length,
      admins,
      termSubs,
      unitSubs,
      free,
      revenue,
      paidStudents,
      gradeSubs,
      itemBreakdown,
      byGrade,
      voucherRedemptions: voucherRedemptionCount,
    },
    voucherUsage,
  };
}
