import { DatabaseSync } from 'node:sqlite';

export interface Migration {
  version: number;
  name: string;
  up: (db: DatabaseSync) => void;
}

const migration001Initial: Migration = {
  version: 1,
  name: '001_initial_tables',
  up: (db) => {
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        grade_id TEXT NOT NULL DEFAULT 'grade-1',
        student_phone TEXT,
        parent_phone TEXT,
        subscription_type TEXT NOT NULL DEFAULT 'none',
        subscribed_unit_ids TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

      CREATE TABLE IF NOT EXISTS vouchers (
        code TEXT PRIMARY KEY,
        plan TEXT NOT NULL,
        grade_id TEXT,
        unit_ids TEXT NOT NULL DEFAULT '[]',
        max_uses INTEGER NOT NULL DEFAULT 100,
        used_count INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS voucher_redemptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        voucher_code TEXT NOT NULL,
        user_id TEXT NOT NULL,
        redeemed_at INTEGER NOT NULL,
        UNIQUE(voucher_code, user_id),
        FOREIGN KEY (voucher_code) REFERENCES vouchers(code),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS rate_limits (
        key TEXT PRIMARY KEY,
        attempts INTEGER NOT NULL DEFAULT 1,
        reset_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS payment_orders (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        provider TEXT NOT NULL,
        plan TEXT NOT NULL,
        grade_id TEXT NOT NULL,
        unit_ids TEXT NOT NULL DEFAULT '[]',
        amount_piasters INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        provider_ref TEXT,
        raw_payload TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_payment_orders_user ON payment_orders(user_id);

      CREATE TABLE IF NOT EXISTS payment_webhook_events (
        event_id TEXT PRIMARY KEY,
        provider TEXT NOT NULL,
        order_id TEXT NOT NULL,
        received_at INTEGER NOT NULL
      );
    `);
  },
};

const migration002ProgressAndAttempts: Migration = {
  version: 2,
  name: '002_progress_and_quiz_attempts',
  up: (db) => {
    db.exec(`
      CREATE TABLE IF NOT EXISTS progress (
        user_id TEXT PRIMARY KEY,
        selected_grade_id TEXT NOT NULL DEFAULT 'grade-2',
        completed_lessons TEXT NOT NULL DEFAULT '[]',
        completed_unit_exams TEXT NOT NULL DEFAULT '[]',
        completed_cumulative_exams TEXT NOT NULL DEFAULT '[]',
        completed_topics TEXT NOT NULL DEFAULT '[]',
        completed_topic_cumulative TEXT NOT NULL DEFAULT '[]',
        exam_results TEXT NOT NULL DEFAULT '{}',
        last_active_item TEXT,
        subscription_type TEXT NOT NULL DEFAULT 'none',
        subscribed_unit_ids TEXT NOT NULL DEFAULT '[]',
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        quiz_id TEXT NOT NULL,
        type TEXT NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        percentage INTEGER NOT NULL,
        passed INTEGER NOT NULL,
        answers TEXT NOT NULL DEFAULT '{}',
        created_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_quiz ON quiz_attempts(user_id, quiz_id);
    `);
  },
};

const migration003SessionSecurity: Migration = {
  version: 3,
  name: '003_users_session_version',
  up: (db) => {
    const userColumns = db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
    const userColNames = new Set(userColumns.map((c) => c.name));
    if (!userColNames.has('session_version')) {
      db.exec('ALTER TABLE users ADD COLUMN session_version INTEGER NOT NULL DEFAULT 1;');
    }
    if (!userColNames.has('password_changed_at')) {
      db.exec('ALTER TABLE users ADD COLUMN password_changed_at INTEGER NOT NULL DEFAULT 0;');
    }
  },
};

const migration004PaymentExpiryAndRevocation: Migration = {
  version: 4,
  name: '004_payment_order_expiry_and_revoked_jtis',
  up: (db) => {
    const orderColumns = db.prepare('PRAGMA table_info(payment_orders)').all() as Array<{
      name: string;
    }>;
    const orderColNames = new Set(orderColumns.map((c) => c.name));
    if (!orderColNames.has('expires_at')) {
      db.exec('ALTER TABLE payment_orders ADD COLUMN expires_at INTEGER;');
    }
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_payment_orders_pending_reuse
        ON payment_orders(user_id, provider, plan, status);

      CREATE TABLE IF NOT EXISTS session_revoked_jtis (
        jti TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        revoked_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_session_revoked_jtis_user
        ON session_revoked_jtis(user_id);
    `);
  },
};

const migration005PaymentGatewayRefs: Migration = {
  version: 5,
  name: '005_payment_gateway_refs',
  up: (db) => {
    const orderColumns = db.prepare('PRAGMA table_info(payment_orders)').all() as Array<{
      name: string;
    }>;
    const orderColNames = new Set(orderColumns.map((c) => c.name));
    // Paymob-side order id from /api/ecommerce/orders (1.3) — the id the
    // payment-keys request and the webhook reconciliation use.
    if (!orderColNames.has('paymob_order_id')) {
      db.exec('ALTER TABLE payment_orders ADD COLUMN paymob_order_id INTEGER;');
    }
    // Stored gateway charge reference/URL (Fawry fawryRefNumber, 1.4) so a
    // re-opened checkout returns the original charge instead of creating a
    // duplicate charge with the same merchantRefNumber.
    if (!orderColNames.has('gateway_charge_ref')) {
      db.exec('ALTER TABLE payment_orders ADD COLUMN gateway_charge_ref TEXT;');
    }
  },
};

const migration006PaymobPaymentUrl: Migration = {
  version: 6,
  name: '006_paymob_payment_url',
  up: (db) => {
    const orderColumns = db.prepare('PRAGMA table_info(payment_orders)').all() as Array<{
      name: string;
    }>;
    const orderColNames = new Set(orderColumns.map((c) => c.name));
    // Stored Paymob hosted payment URL (E3): a re-opened pending Paymob
    // checkout returns this URL instead of creating a second Paymob
    // payment for the same local order.
    if (!orderColNames.has('gateway_payment_url')) {
      db.exec('ALTER TABLE payment_orders ADD COLUMN gateway_payment_url TEXT;');
    }
  },
};

const MIGRATIONS: Migration[] = [
  migration001Initial,
  migration002ProgressAndAttempts,
  migration003SessionSecurity,
  migration004PaymentExpiryAndRevocation,
  migration005PaymentGatewayRefs,
  migration006PaymobPaymentUrl,
];

/** Applies all pending versioned SQLite schema migrations atomically. */
export function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at INTEGER NOT NULL
    );
  `);

  const appliedRows = db.prepare('SELECT version FROM schema_migrations').all() as Array<{
    version: number;
  }>;
  const applied = new Set(appliedRows.map((r) => r.version));

  const insertMigration = db.prepare(
    'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
  );

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) continue;
    db.exec('BEGIN IMMEDIATE TRANSACTION;');
    try {
      migration.up(db);
      insertMigration.run(migration.version, migration.name, Date.now());
      db.exec('COMMIT;');
    } catch (err) {
      try {
        db.exec('ROLLBACK;');
      } catch {}
      throw err;
    }
  }
}
