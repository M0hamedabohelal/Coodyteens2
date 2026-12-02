import { getSetting, setSetting } from '@/lib/server/db';
import {
  DEFAULT_ACCESS_CONTROL_POLICY,
  DEFAULT_ADMIN_LOCK_REASON,
  sanitizeAccessControlPolicy,
  type AccessControlPolicy,
} from '@/lib/accessControlPolicy';
import { mockCumulativeExams, mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';

export const ACCESS_CONTROL_SETTING_KEY = 'access_control_policy';

/**
 * Fail-closed policy used when the stored policy is corrupt: every known
 * unit, programming track, and cumulative exam is admin-locked, so no
 * content is accidentally opened by a broken setting.
 */
export function getLockedAccessControlPolicy(): AccessControlPolicy {
  const lockedEntry = { mode: 'locked' as const, reason: DEFAULT_ADMIN_LOCK_REASON };
  return {
    units: Object.fromEntries(mockUnits.map((unit) => [unit.id, lockedEntry])),
    tracks: Object.fromEntries(mockProgrammingLanguages.map((lang) => [lang.id, lockedEntry])),
    exams: Object.fromEntries(mockCumulativeExams.map((exam) => [exam.id, lockedEntry])),
  };
}

export function getAccessControlPolicy(): AccessControlPolicy {
  try {
    const raw = getSetting(ACCESS_CONTROL_SETTING_KEY);
    if (!raw) return DEFAULT_ACCESS_CONTROL_POLICY;
    const parsed = JSON.parse(raw);
    return sanitizeAccessControlPolicy(parsed);
  } catch (err) {
    // Corrupt stored policy must fail closed (lock everything), never fall
    // back to the permissive default policy.
    console.error('[accessControl] Corrupt access_control_policy setting; locking all content.', err);
    return getLockedAccessControlPolicy();
  }
}

export function setAccessControlPolicy(policy: unknown): AccessControlPolicy {
  const sanitized = sanitizeAccessControlPolicy(policy);
  const next: AccessControlPolicy = {
    ...sanitized,
    updatedAt: Date.now(),
  };
  setSetting(ACCESS_CONTROL_SETTING_KEY, JSON.stringify(next));
  return next;
}
