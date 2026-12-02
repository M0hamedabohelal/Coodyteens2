import crypto from 'node:crypto';
import { getDb } from './connection';
import {
  VALID_UNIT_OR_TRACK_RE,
  toVoucherView,
  type VoucherRecord,
  type VoucherView,
} from './schema';

const VOUCHER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateSecureVoucherCode(prefix: string): string {
  const cleanPrefix =
    prefix
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8) || 'CODY';
  const randomBlock = (len: number) => {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += VOUCHER_ALPHABET[crypto.randomInt(0, VOUCHER_ALPHABET.length)];
    }
    return out;
  };
  return `${cleanPrefix}-${randomBlock(4)}-${randomBlock(4)}`;
}

export function getVoucher(code: string): VoucherRecord | null {
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();
  const row = db.prepare('SELECT * FROM vouchers WHERE code = ?').get(cleanCode) as
    VoucherRecord | undefined;
  return row || null;
}

export function listVouchers(): VoucherView[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM vouchers ORDER BY created_at DESC')
    .all() as unknown as VoucherRecord[];
  return rows.map(toVoucherView);
}

export function createVoucherBatch(options: {
  count: number;
  prefix?: string;
  plan: 'unit' | 'term';
  gradeId?: string | null;
  unitIds?: string[];
  maxUses: number;
}): VoucherView[] {
  const count = Math.trunc(options.count);
  const maxUses = Math.trunc(options.maxUses);
  if (!Number.isFinite(count) || count < 1 || count > 100) {
    throw new Error('invalid_count');
  }
  if (!Number.isFinite(maxUses) || maxUses < 1 || maxUses > 10000) {
    throw new Error('invalid_max_uses');
  }
  const plan = options.plan === 'term' ? 'term' : 'unit';
  const gradeId =
    options.gradeId === 'grade-1' || options.gradeId === 'grade-2' ? options.gradeId : null;
  const sanitizedUnits =
    plan === 'unit' ? (options.unitIds || []).filter((id) => VALID_UNIT_OR_TRACK_RE.test(id)) : [];

  const db = getDb();
  const prefix = options.prefix || 'CODY';
  const checkStmt = db.prepare('SELECT code FROM vouchers WHERE code = ?');
  const insertStmt = db.prepare(`
    INSERT INTO vouchers (code, plan, grade_id, unit_ids, max_uses, used_count, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, 0, 1, ?)
  `);

  const created: VoucherView[] = [];
  const baseTime = Date.now();
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    for (let i = 0; i < count; i++) {
      let code = generateSecureVoucherCode(prefix);
      let guard = 0;
      while (checkStmt.get(code) && guard < 10) {
        code = generateSecureVoucherCode(prefix);
        guard++;
      }
      const ts = baseTime + i;
      insertStmt.run(code, plan, gradeId, JSON.stringify(sanitizedUnits), maxUses, ts);
      created.push({
        code,
        plan,
        gradeId,
        unitIds: sanitizedUnits,
        maxUses,
        usedCount: 0,
        isActive: true,
        createdAt: ts,
      });
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  return created;
}

export function setVoucherActive(code: string, isActive: boolean): VoucherView | null {
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();
  if (!getVoucher(cleanCode)) return null;

  db.prepare('UPDATE vouchers SET is_active = ? WHERE code = ?').run(isActive ? 1 : 0, cleanCode);
  const updated = getVoucher(cleanCode);
  return updated ? toVoucherView(updated) : null;
}

export function updateVoucherMaxUses(code: string, maxUses: number): VoucherView | null {
  const cleanMax = Math.trunc(maxUses);
  if (!Number.isFinite(cleanMax) || cleanMax < 1 || cleanMax > 10000) {
    throw new Error('invalid_max_uses');
  }
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();
  if (!getVoucher(cleanCode)) return null;

  db.prepare('UPDATE vouchers SET max_uses = ? WHERE code = ?').run(cleanMax, cleanCode);
  const updated = getVoucher(cleanCode);
  return updated ? toVoucherView(updated) : null;
}

// Redemption lives in ./voucherRedemption (split from vouchers.ts, 5.4).
export { redeemVoucherTransaction } from './voucherRedemption';
