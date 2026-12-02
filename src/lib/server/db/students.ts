import { getDb } from './connection';
import { parseJsonStringArray, VALID_UNIT_OR_TRACK_RE, type UserRecord } from './schema';
import { getUserById } from './users';

/** Returns registered students for Admin portal. */
export function listStudents(): Array<{
  id: string;
  name: string;
  email: string;
  gradeId: string;
  studentPhone: string | null;
  parentPhone: string | null;
  subscriptionType: string;
  subscribedUnitIds: string[];
  createdAt: number;
}> {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM users WHERE role = ? ORDER BY created_at DESC')
    .all('student') as unknown as UserRecord[];

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    gradeId: r.grade_id,
    studentPhone: r.student_phone,
    parentPhone: r.parent_phone,
    subscriptionType: r.subscription_type,
    subscribedUnitIds: parseJsonStringArray(r.subscribed_unit_ids),
    createdAt: r.created_at,
  }));
}

/** Updates a student's grade and/or subscription entitlements directly from the Admin dashboard. */
export function updateStudentAdminControls(
  userId: string,
  updates: {
    gradeId?: 'grade-1' | 'grade-2';
    subscriptionType?: 'none' | 'unit' | 'term';
    subscribedUnitIds?: string[];
  },
): {
  id: string;
  name: string;
  email: string;
  gradeId: string;
  studentPhone: string;
  parentPhone: string;
  subscriptionType: 'none' | 'unit' | 'term';
  subscribedUnitIds: string[];
  createdAt: number;
} | null {
  const existing = getUserById(userId);
  if (!existing || existing.role !== 'student') {
    return null;
  }

  const nextGradeId = updates.gradeId ?? existing.grade_id;
  const nextSubscriptionType: 'none' | 'unit' | 'term' =
    updates.subscriptionType ?? existing.subscription_type;

  const existingUnits = parseJsonStringArray(existing.subscribed_unit_ids);
  let nextUnits: string[];
  if (nextSubscriptionType === 'none') {
    nextUnits = [];
  } else if (updates.subscribedUnitIds !== undefined) {
    nextUnits = Array.from(
      new Set(updates.subscribedUnitIds.filter((id) => VALID_UNIT_OR_TRACK_RE.test(id))),
    ).slice(0, 32);
  } else if (nextSubscriptionType === 'term') {
    nextUnits =
      nextGradeId === 'grade-1'
        ? ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4']
        : ['unit-1', 'unit-2', 'unit-3', 'unit-4'];
  } else {
    nextUnits = existingUnits;
  }

  const db = getDb();
  const now = Date.now();
  const unitsJson = JSON.stringify(nextUnits);
  // Both writes in one transaction (4.3): a crash between them used to
  // leave users and progress disagreeing about the subscription.
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    db.prepare(
      `
    UPDATE users
    SET grade_id = ?, subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE id = ?
  `,
    ).run(nextGradeId, nextSubscriptionType, unitsJson, now, userId);

    // Upsert, not a bare UPDATE (C5): a user without a progress row used
    // to silently keep no subscription in progress while users said
    // otherwise. The grade is synced here too so progress never disagrees
    // with users.grade_id.
    db.prepare(
      `
    INSERT INTO progress (user_id, selected_grade_id, subscription_type, subscribed_unit_ids, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      selected_grade_id = excluded.selected_grade_id,
      subscription_type = excluded.subscription_type,
      subscribed_unit_ids = excluded.subscribed_unit_ids,
      updated_at = excluded.updated_at
  `,
    ).run(userId, nextGradeId, nextSubscriptionType, unitsJson, now);
    db.exec('COMMIT;');
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }

  const updated = getUserById(userId);
  if (!updated) return null;
  return {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    gradeId: updated.grade_id,
    studentPhone: updated.student_phone,
    parentPhone: updated.parent_phone,
    subscriptionType: updated.subscription_type,
    subscribedUnitIds: parseJsonStringArray(updated.subscribed_unit_ids),
    createdAt: updated.created_at,
  };
}

/**
 * Self-service grade change (PATCH /api/auth/grade): updates users.grade_id
 * AND progress.selected_grade_id together in one transaction, so payments
 * and vouchers (which read users.grade_id) can never disagree with the
 * progress display.
 *
 * The policy is enforced HERE, inside the same IMMEDIATE transaction as
 * the writes (C7/F5) — never in the route before it — so a subscription
 * or a pending payment order granted/created between the route's read and
 * the write cannot slip through:
 * - blocked after a subscription (`grade_change_blocked`);
 * - blocked while a still-fresh pending payment order exists
 *   (`pending_order`): the order was priced for the old grade, and
 *   fulfilment grants the grade stored on the order. The student must let
 *   the order expire (24h) or pay/cancel it first; the order is never
 *   silently re-priced. Fulfilment keeps granting the order's stored
 *   grade, so the two can never disagree.
 * An admin grade change (updateStudentAdminControls) is deliberate and is
 * not subject to this block; see docs/DECISIONS.md.
 */
export function updateStudentGrade(
  userId: string,
  gradeId: 'grade-1' | 'grade-2',
):
  | { ok: true; id: string; gradeId: string }
  | {
      ok: false;
      error: 'user_not_found' | 'grade_change_blocked' | 'pending_order';
    } {
  const db = getDb();
  const now = Date.now();
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const existing = getUserById(userId);
    if (!existing || existing.role !== 'student') {
      db.exec('ROLLBACK;');
      return { ok: false, error: 'user_not_found' };
    }
    if (existing.subscription_type !== 'none') {
      db.exec('ROLLBACK;');
      return { ok: false, error: 'grade_change_blocked' };
    }
    const pendingOrder = db
      .prepare(
        `SELECT id FROM payment_orders
         WHERE user_id = ? AND status = 'pending'
           AND (expires_at IS NULL OR expires_at > ?)
         LIMIT 1`,
      )
      .get(userId, now);
    if (pendingOrder) {
      db.exec('ROLLBACK;');
      return { ok: false, error: 'pending_order' };
    }
    db.prepare('UPDATE users SET grade_id = ?, updated_at = ? WHERE id = ?').run(
      gradeId,
      now,
      userId,
    );
    db.prepare(
      `INSERT INTO progress (user_id, selected_grade_id, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         selected_grade_id = excluded.selected_grade_id,
         updated_at = excluded.updated_at`,
    ).run(userId, gradeId, now);
    db.exec('COMMIT;');
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }

  return { ok: true, id: userId, gradeId };
}
