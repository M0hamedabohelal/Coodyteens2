import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

fs.mkdirSync('data/backups', { recursive: true });
fs.mkdirSync('.data/backups', { recursive: true });

const dbPath = path.join(process.cwd(), 'data', 'codyteens.db');
if (fs.existsSync(dbPath)) {
  const db = new DatabaseSync(dbPath);
  const backupFile = path
    .join(process.cwd(), 'data', 'backups', `codyteens-${Date.now()}.db`)
    .replace(/\\/g, '/');
  db.exec(`VACUUM INTO '${backupFile}';`);
  console.log('Database backed up to:', backupFile);

  db.exec(
    `UPDATE vouchers SET is_active = 0 WHERE code IN ('CODY-TERM-2026', 'THANWEYA-TERM-2026', 'VIP-EXCELLENCE-2026', 'UNIT-ACCESS-2026');`,
  );
  const rows = db.prepare('SELECT code, is_active, used_count FROM vouchers').all();
  console.log('Vouchers in DB after deactivation:', rows);
  db.close();
} else {
  console.log('No DB file found at:', dbPath);
}

const storePath = path.join(process.cwd(), '.data', 'store.json');
if (fs.existsSync(storePath)) {
  const backupStore = path.join(process.cwd(), '.data', 'backups', `store-${Date.now()}.json`);
  fs.copyFileSync(storePath, backupStore);
  console.log('Store backed up to:', backupStore);
}
