import { getDb } from './connection';
import { SESSION_MAX_AGE } from '@/lib/session';

/**
 * Per-user revoked session token ids (`jti`).
 *
 * `verifySession` in `src/lib/session.ts` stays signature-only (it must run
 * in the Edge/Node proxy without database access), so revocation is enforced
 * by the server-side resolvers that call it: `resolveAuthenticatedSession`
 * and `requireAdmin`. Call `revokeSessionJti` from logout / password-change
 * flows so a stolen token stops working even before its `exp`.
 */

/**
 * Deletes revocation rows whose token can no longer be valid: student
 * tokens live at most SESSION_MAX_AGE (7 days; admin tokens only 12
 * hours), so a revocation older than that can never match a live token.
 */
export function pruneExpiredRevokedJtis(nowMs: number = Date.now()): number {
  const db = getDb();
  const cutoff = nowMs - SESSION_MAX_AGE * 1000;
  const result = db
    .prepare('DELETE FROM session_revoked_jtis WHERE revoked_at <= ?')
    .run(cutoff);
  return Number(result.changes);
}

export function revokeSessionJti(jti: string, userId: string): void {
  if (!jti || !userId) return;
  const db = getDb();
  // Prune on insert (4.4) so the table stays bounded without a cron.
  pruneExpiredRevokedJtis();
  db.prepare(
    `INSERT OR IGNORE INTO session_revoked_jtis (jti, user_id, revoked_at) VALUES (?, ?, ?)`,
  ).run(jti, userId, Date.now());
}

export function isSessionJtiRevoked(jti: string | undefined | null): boolean {
  if (!jti) return false;
  const db = getDb();
  const row = db.prepare('SELECT jti FROM session_revoked_jtis WHERE jti = ?').get(jti) as
    | { jti: string }
    | undefined;
  return Boolean(row);
}
