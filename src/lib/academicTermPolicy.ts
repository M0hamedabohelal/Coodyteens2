export type AcademicSemesterId = 'sem-1' | 'sem-2';

export const DEFAULT_ACTIVE_SEMESTER: AcademicSemesterId = 'sem-1';

export function normalizeSemester(val: unknown): AcademicSemesterId {
  return val === 'sem-2' ? 'sem-2' : 'sem-1';
}

/**
 * Grade 1 is split into Term 1 (sem-1) and Term 2 (sem-2).
 * When the active academic semester is Term 1 ('sem-1'), everything in Term 2
 * ('sem-2' / 'term-2') is locked for Grade 1.
 * Grade 2 is continuous ("كله على بعضه") and is never term-locked.
 */
export function isTermLockedForGrade(
  gradeId: string | undefined,
  termOrSemesterId: string | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
): boolean {
  if (gradeId !== 'grade-1') return false;
  if (activeSemester !== 'sem-1') return false;
  return termOrSemesterId === 'sem-2' || termOrSemesterId === 'term-2';
}
