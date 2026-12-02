#!/usr/bin/env node
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const dbPath = path.resolve(process.cwd(), 'data/codyteens.db');
if (!fs.existsSync(dbPath)) {
  console.log(`Database not found at ${dbPath}, nothing to disable.`);
  process.exit(0);
}

const db = new DatabaseSync(dbPath);
const demoCodes = [
  'CODY-TERM-2026',
  'THANWEYA-TERM-2026',
  'VIP-EXCELLENCE-2026',
  'UNIT-ACCESS-2026',
];

const updateStmt = db.prepare(`
  UPDATE vouchers
  SET is_active = 0
  WHERE code = ?
`);

for (const code of demoCodes) {
  updateStmt.run(code);
}

const selectAll = db.prepare('SELECT code, plan, is_active, used_count, max_uses FROM vouchers');
const vouchers = selectAll.all();

console.log('--- Current Vouchers State in DB ---');
console.table(vouchers);
console.log('Demo vouchers successfully deactivated.');
