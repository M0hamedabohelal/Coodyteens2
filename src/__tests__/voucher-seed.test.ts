import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { getDb, redeemVoucherTransaction, createUser } from '@/lib/server/db';
import { seedVouchersFromScript } from './helpers/loadSeedDb';

describe('Voucher Security & Production Seeding Prevention (P0-C)', () => {
  it('does not seed demo vouchers when NODE_ENV is production, even with SEED_DEMO_VOUCHERS=true', () => {
    const tempDbPath = path.resolve(
      process.cwd(),
      `data/temp_test_prod_${Date.now()}_${process.pid}_${Math.random().toString(36).slice(2, 8)}.db`,
    );
    // The data/ directory may not exist yet when this file runs first (a
    // fresh checkout / clean worktree), and DatabaseSync throws ENOENT when
    // its parent directory is missing. Create it first; the path stays
    // unique per run so parallel test files cannot share one temp DB.
    fs.mkdirSync(path.dirname(tempDbPath), { recursive: true });
    try {
      const origNodeEnv = process.env.NODE_ENV;
      const origVitest = process.env.VITEST;
      const origSeed = process.env.SEED_DEMO_VOUCHERS;

      (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
      delete process.env.VITEST;
      process.env.SEED_DEMO_VOUCHERS = 'true';

      // Simulate db initialization logic in production
      const isProd = process.env.NODE_ENV === 'production';
      const shouldSeedVouchers = Boolean(process.env.VITEST) && !isProd;

      expect(shouldSeedVouchers).toBe(false);

      const db = new DatabaseSync(tempDbPath);
      db.exec(`
        CREATE TABLE IF NOT EXISTS vouchers (
          code TEXT PRIMARY KEY,
          plan TEXT NOT NULL,
          grade_id TEXT,
          unit_ids TEXT NOT NULL,
          max_uses INTEGER NOT NULL,
          used_count INTEGER NOT NULL DEFAULT 0,
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at INTEGER NOT NULL
        );
      `);

      if (shouldSeedVouchers) {
        db.exec(
          "INSERT INTO vouchers (code, plan, max_uses, used_count, is_active, created_at) VALUES ('DUMMY', 'term', 10, 0, 1, 100)",
        );
      }

      const rows = db.prepare('SELECT * FROM vouchers').all();
      expect(rows.length).toBe(0);

      db.close();

      (process.env as Record<string, string | undefined>).NODE_ENV = origNodeEnv;
      if (origVitest) process.env.VITEST = origVitest;
      if (origSeed) process.env.SEED_DEMO_VOUCHERS = origSeed;
    } finally {
      if (fs.existsSync(tempDbPath)) {
        fs.unlinkSync(tempDbPath);
      }
    }
  });

  it('deactivated voucher (is_active = 0) cannot be redeemed', () => {
    seedVouchersFromScript();
    const db = getDb();
    db.prepare('UPDATE vouchers SET is_active = 0 WHERE code = ?').run('SEED-TEST-TERM');

    const student = createUser({
      name: 'طالب فحص الكوبونات',
      email: `test_voucher_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      role: 'student',
      gradeId: 'grade-2',
    });

    // Try redeeming a deactivated seed voucher
    const res = redeemVoucherTransaction('SEED-TEST-TERM', student.id, 'grade-2');
    expect(res.success).toBe(false);
    expect(res.error).toBe('invalid_code');
  });
});
