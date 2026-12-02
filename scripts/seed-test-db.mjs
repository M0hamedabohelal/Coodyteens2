import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import ts from 'typescript';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const temporaryDataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'codyteens-seed-'));
const temporaryDatabase = path.join(temporaryDataDirectory, 'codyteens.db');

try {
  const migrationsPath = path.join(projectRoot, 'src/lib/server/db/migrations/index.ts');
  const source = fs.readFileSync(migrationsPath, 'utf8');
  const compiled = ts.transpile(source, {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  });
  const module = { exports: {} };
  const require = createRequire(import.meta.url);
  new Function('require', 'module', 'exports', compiled)(require, module, module.exports);
  const { runMigrations } = module.exports;
  if (typeof runMigrations !== 'function') throw new Error('Unable to load database migrations');

  const db = new DatabaseSync(temporaryDatabase);
  db.exec('PRAGMA foreign_keys = ON;');
  runMigrations(db);
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    db.prepare(
      `
      INSERT INTO users (
        id, email, name, password_hash, role, grade_id, subscription_type,
        subscribed_unit_ids, session_version, password_changed_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'student', 'grade-2', 'none', '[]', 1, 0, ?, ?)
    `,
    ).run(
      'usr_seed_demo_student',
      'seed.student@example.test',
      'Seed Test Student',
      'seed-password-hash-not-for-authentication',
      Date.now(),
      Date.now(),
    );
    const now = Date.now();
    const insertVoucher = db.prepare(`
      INSERT INTO vouchers (code, plan, grade_id, unit_ids, max_uses, used_count, is_active, created_at)
      VALUES (?, ?, NULL, '[]', ?, 0, 1, ?)
    `);
    insertVoucher.run('SEED-TEST-TERM', 'term', 100, now);
    insertVoucher.run('SEED-TEST-UNIT', 'unit', 50, now);
    db.exec('COMMIT;');
  } catch (error) {
    db.exec('ROLLBACK;');
    throw error;
  }
  db.close();

  const destination = path.resolve(process.argv[2] || path.join(projectRoot, '.data/test-seed'));
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(temporaryDatabase, destination);
  console.log(`Created isolated test database: ${destination}`);
  console.log(
    'The seed student has no usable password hash. Do not use this database in production.',
  );
} finally {
  fs.rmSync(temporaryDataDirectory, { recursive: true, force: true });
}
