import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { runMigrations } from './migrations';

let dbInstance: DatabaseSync | null = null;

const TEST_VOUCHER_CODES = [
  'CODY-TERM-2026',
  'THANWEYA-TERM-2026',
  'VIP-EXCELLENCE-2026',
  'UNIT-ACCESS-2026',
];

export function resetTestDbForTesting(): void {
  if (process.env.VITEST && dbInstance) {
    try {
      dbInstance.close();
    } catch {}
    dbInstance = null;
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const isVitest = Boolean(process.env.VITEST);
  let db: DatabaseSync;

  if (isVitest) {
    db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON;');
  } else {
    const configuredDir = process.env.CODYTEENS_DATA_DIR?.trim();
    const dataDir = configuredDir ? path.resolve(configuredDir) : path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, 'codyteens.db');
    db = new DatabaseSync(dbPath);
    db.exec('PRAGMA busy_timeout = 10000;');
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
  }

  runMigrations(db);

  const isProd = process.env.NODE_ENV === 'production';

  if (isProd && !isVitest) {
    // Defense in depth: ensure test voucher codes never remain active/unredeemed in production DB.
    const delStmt = db.prepare('DELETE FROM vouchers WHERE code = ? AND used_count = 0');
    const disableStmt = db.prepare('UPDATE vouchers SET is_active = 0 WHERE code = ?');
    for (const testCode of TEST_VOUCHER_CODES) {
      delStmt.run(testCode);
      disableStmt.run(testCode);
    }
  }

  dbInstance = db;
  return dbInstance;
}
