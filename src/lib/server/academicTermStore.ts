import { getSetting, setSetting } from '@/lib/server/db';
import { AcademicSemesterId, DEFAULT_ACTIVE_SEMESTER, normalizeSemester } from '@/lib/academicTermPolicy';

const ACTIVE_SEMESTER_KEY = 'active_semester';

export function getActiveSemester(): AcademicSemesterId {
  const raw = getSetting(ACTIVE_SEMESTER_KEY);
  return raw ? normalizeSemester(raw) : DEFAULT_ACTIVE_SEMESTER;
}

export function setActiveSemester(semester: AcademicSemesterId): AcademicSemesterId {
  const normalized = normalizeSemester(semester);
  setSetting(ACTIVE_SEMESTER_KEY, normalized);
  return normalized;
}
