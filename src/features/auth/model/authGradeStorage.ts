/**
 * localStorage keeps only the selected grade as a display preference —
 * never identity, role, or personal data. Phone numbers come from
 * GET /api/auth/session (the signed server session) and are never written
 * to localStorage (2.3).
 */
export const gradeKey = (email: string) => `egypt_edu_grade_${email.toLowerCase().trim()}`;

/**
 * Only the selected grade is ever read from localStorage, and only as a
 * display preference. Phone numbers are personal data: they come from
 * GET /api/auth/session (the signed server session) and are never written
 * to localStorage (2.3).
 */
export function readStoredUserData(email: string | undefined): {
  gradeId?: string;
} {
  if (!email || typeof window === 'undefined') return {};
  try {
    return {
      gradeId: localStorage.getItem(gradeKey(email)) || undefined,
    };
  } catch {
    return {};
  }
}
