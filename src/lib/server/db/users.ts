import crypto from 'node:crypto';
import { getAdminEmails } from '@/lib/session';
import { getDb } from './connection';
import type { UserRecord } from './schema';

/** Password hashing with scrypt and a random 16-byte salt (OWASP compliant). */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

/** Timing-safe password verification. */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    const key = Buffer.from(keyHex, 'hex');
    const derivedKey = crypto.scryptSync(password, salt, 64);
    if (key.length !== derivedKey.length) return false;
    return crypto.timingSafeEqual(key, derivedKey);
  } catch {
    return false;
  }
}

export function getUserByEmail(email: string): UserRecord | null {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalized) as
    UserRecord | undefined;
  return row || null;
}

export function getUserById(id: string): UserRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRecord | undefined;
  return row || null;
}

export function createUser(data: {
  name: string;
  email: string;
  password: string;
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
  role?: 'student' | 'admin';
}): UserRecord {
  const db = getDb();
  const id = `usr_${crypto.randomUUID()}`;
  const normalizedEmail = data.email.trim().toLowerCase();
  // Defence in depth: no caller may create a student row with an admin email,
  // and an invalid grade is rejected instead of silently coerced to grade-1.
  if (getAdminEmails().includes(normalizedEmail)) {
    throw new Error('admin_email_forbidden');
  }
  if (data.gradeId !== undefined && data.gradeId !== 'grade-1' && data.gradeId !== 'grade-2') {
    throw new Error('invalid_grade_id');
  }
  const passwordHash = hashPassword(data.password);
  const now = Date.now();
  const gradeId = data.gradeId === 'grade-2' ? 'grade-2' : 'grade-1';
  const role = data.role || 'student';

  db.prepare(
    `
    INSERT INTO users (
      id, email, name, password_hash, role, grade_id, student_phone, parent_phone,
      subscription_type, subscribed_unit_ids, session_version, password_changed_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'none', '[]', 1, 0, ?, ?)
  `,
  ).run(
    id,
    normalizedEmail,
    data.name.trim(),
    passwordHash,
    role,
    gradeId,
    data.studentPhone?.trim() || null,
    data.parentPhone?.trim() || null,
    now,
    now,
  );

  return getUserById(id)!;
}

export function changeUserPassword(
  userId: string,
  newPassword: string,
): { success: boolean; sessionVersion: number; passwordChangedAt: number } | null {
  const existing = getUserById(userId);
  if (!existing) return null;

  const db = getDb();
  const now = Date.now();
  const nextVersion = (existing.session_version || 1) + 1;
  const newHash = hashPassword(newPassword);

  db.prepare(
    `
    UPDATE users
    SET password_hash = ?, session_version = ?, password_changed_at = ?, updated_at = ?
    WHERE id = ?
  `,
  ).run(newHash, nextVersion, now, now, userId);

  return { success: true, sessionVersion: nextVersion, passwordChangedAt: now };
}

export function updateUserSubscription(
  userId: string,
  subscriptionType: 'none' | 'unit' | 'term',
  subscribedUnitIds: string[],
): void {
  const db = getDb();
  const now = Date.now();
  const unitsJson = JSON.stringify(subscribedUnitIds);
  db.prepare(
    `
    UPDATE users
    SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE id = ?
  `,
  ).run(subscriptionType, unitsJson, now, userId);

  db.prepare(
    `
    UPDATE progress
    SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE user_id = ?
  `,
  ).run(subscriptionType, unitsJson, now, userId);
}
