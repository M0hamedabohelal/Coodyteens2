import {
  DEFAULT_ACTIVE_SEMESTER,
  isTermLockedForGrade,
  type AcademicSemesterId,
} from '@/lib/academicTermPolicy';

export type AccessOverrideMode = 'default' | 'locked' | 'free_preview';

export interface AccessControlEntry {
  mode: AccessOverrideMode;
  reason?: string;
}

export interface AccessControlPolicy {
  /** Override per curriculum unit ID (`unit-1`, `g1-unit-3`, etc.) */
  units: Record<string, AccessControlEntry>;
  /** Override per practical programming track ID (`python`, `javascript`, `scratch`, `html`) */
  tracks: Record<string, AccessControlEntry>;
  /** Override per cumulative exam ID (`cum-exam-1-2`, `cum-exam-g1-u3`, etc.) */
  exams: Record<string, AccessControlEntry>;
  updatedAt?: number;
}

export const DEFAULT_ACCESS_CONTROL_POLICY: AccessControlPolicy = {
  units: {},
  tracks: {},
  exams: {},
};

export const DEFAULT_ADMIN_LOCK_REASON = 'تم إغلاق هذا المحتوى مؤقتاً من قِبل إدارة المنصة.';

const MAX_REASON_LENGTH = 240;

function isValidMode(value: unknown): value is AccessOverrideMode {
  return value === 'default' || value === 'locked' || value === 'free_preview';
}

function sanitizeRecord(raw: unknown): Record<string, AccessControlEntry> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, AccessControlEntry> = {};

  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = key.trim();
    if (
      !cleanKey ||
      cleanKey.length > 64 ||
      !val ||
      typeof val !== 'object' ||
      Array.isArray(val)
    ) {
      continue;
    }
    const entryObj = val as { mode?: unknown; reason?: unknown };
    if (!isValidMode(entryObj.mode) || entryObj.mode === 'default') {
      continue;
    }
    const cleanReason =
      typeof entryObj.reason === 'string' ? entryObj.reason.trim().slice(0, MAX_REASON_LENGTH) : '';

    result[cleanKey] = cleanReason
      ? { mode: entryObj.mode, reason: cleanReason }
      : { mode: entryObj.mode };
  }

  return result;
}

export function sanitizeAccessControlPolicy(raw: unknown): AccessControlPolicy {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { units: {}, tracks: {}, exams: {} };
  }
  const obj = raw as Record<string, unknown>;
  return {
    units: sanitizeRecord(obj.units),
    tracks: sanitizeRecord(obj.tracks),
    exams: sanitizeRecord(obj.exams),
    ...(typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt)
      ? { updatedAt: obj.updatedAt }
      : {}),
  };
}

export function getUnitAccessOverride(
  policy: AccessControlPolicy | undefined,
  unitId: string | undefined,
): AccessControlEntry {
  if (!policy || !unitId) return { mode: 'default' };
  return policy.units?.[unitId] || { mode: 'default' };
}

export function getTrackAccessOverride(
  policy: AccessControlPolicy | undefined,
  trackId: string | undefined,
): AccessControlEntry {
  if (!policy || !trackId) return { mode: 'default' };
  return policy.tracks?.[trackId] || { mode: 'default' };
}

export function getExamAccessOverride(
  policy: AccessControlPolicy | undefined,
  examId: string | undefined,
): AccessControlEntry {
  if (!policy || !examId) return { mode: 'default' };
  return policy.exams?.[examId] || { mode: 'default' };
}

export function isEntryAdminLocked(entry: AccessControlEntry | undefined): boolean {
  return entry?.mode === 'locked';
}

export function isEntryFreePreview(entry: AccessControlEntry | undefined): boolean {
  return entry?.mode === 'free_preview';
}

export function resolveAdminLockReason(
  entry: AccessControlEntry | undefined,
  fallback = DEFAULT_ADMIN_LOCK_REASON,
): string {
  const custom = entry?.reason?.trim();
  return custom ? custom : fallback;
}

export function isUnitEffectiveTermLocked(
  unit: { id: string; gradeId: string; semesterId?: string } | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  policy?: AccessControlPolicy,
): boolean {
  // Fail closed: an unknown/missing unit is treated as locked.
  if (!unit) return true;
  const override = getUnitAccessOverride(policy, unit.id);
  if (override.mode === 'free_preview') return false;
  return isTermLockedForGrade(unit.gradeId, unit.semesterId, activeSemester);
}

export function isTrackEffectiveTermLocked(
  language: { id: string; gradeId: string; termId?: string } | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  policy?: AccessControlPolicy,
): boolean {
  // Fail closed: an unknown/missing track is treated as locked.
  if (!language) return true;
  const override = getTrackAccessOverride(policy, language.id);
  if (override.mode === 'free_preview') return false;
  return isTermLockedForGrade(language.gradeId, language.termId, activeSemester);
}

export function isExamEffectiveTermLocked(
  exam: { id: string; gradeId: string; semesterId?: string } | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  policy?: AccessControlPolicy,
): boolean {
  // Fail closed: an unknown/missing exam is treated as locked.
  if (!exam) return true;
  const override = getExamAccessOverride(policy, exam.id);
  if (override.mode === 'free_preview') return false;
  return isTermLockedForGrade(exam.gradeId, exam.semesterId, activeSemester);
}
