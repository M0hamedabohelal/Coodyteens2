import { Unit, ProgrammingLanguage, CumulativeExam } from '@/shared/types';
import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { logger } from '@/shared/lib/logger';

export const CURRICULUM_STORAGE_KEYS = {
  units: 'egypt_edu_units',
  cumulativeExams: 'egypt_edu_cumulative_exams',
  programmingLanguages: 'egypt_edu_programming_languages',
} as const;

export function loadHydratedCurriculumData(): {
  units: Unit[];
  cumulativeExams: CumulativeExam[];
  programmingLanguages: ProgrammingLanguage[];
} {
  let units = mockUnits;
  let cumulativeExams = mockCumulativeExams;
  let programmingLanguages = mockProgrammingLanguages;

  try {
    const savedUnits = localStorage.getItem(CURRICULUM_STORAGE_KEYS.units);
    if (savedUnits) {
      const parsed: Unit[] = JSON.parse(savedUnits);
      const existingIds = new Set(parsed.map((u) => u.id));
      const missing = mockUnits.filter((u) => !existingIds.has(u.id));
      const mergedUnits = missing.length > 0 ? [...parsed, ...missing] : parsed;
      units = mergedUnits.map((u) => {
        const def = mockUnits.find((d) => d.id === u.id);
        if (!def) return u;
        if (def.gradeId === 'grade-2' && u.semesterId !== 'all') {
          return { ...u, semesterId: 'all' };
        }
        if (u.semesterId === 'sem-1' && def.semesterId !== 'sem-1') {
          return { ...u, semesterId: def.semesterId };
        }
        return u;
      });
    }

    const savedExams = localStorage.getItem(CURRICULUM_STORAGE_KEYS.cumulativeExams);
    if (savedExams) {
      const parsed: CumulativeExam[] = JSON.parse(savedExams);
      const existingIds = new Set(parsed.map((e) => e.id));
      const missing = mockCumulativeExams.filter((e) => !existingIds.has(e.id));
      const merged = missing.length > 0 ? [...parsed, ...missing] : parsed;
      cumulativeExams = merged.map((e) => {
        const def = mockCumulativeExams.find((d) => d.id === e.id);
        if (!def) return e;
        return {
          ...e,
          semesterId: def.semesterId,
          afterUnitId: e.afterUnitId || def.afterUnitId,
          requiredUnitIds: def.requiredUnitIds,
          description: e.id === 'cum-exam-1-2' ? '' : def.description,
        };
      });
    }

    const savedLanguages = localStorage.getItem(CURRICULUM_STORAGE_KEYS.programmingLanguages);
    if (savedLanguages) {
      const parsed = JSON.parse(savedLanguages) as ProgrammingLanguage[];
      const existingIds = new Set(parsed.map((l) => l.id));
      const missing = mockProgrammingLanguages.filter((l) => !existingIds.has(l.id));
      programmingLanguages = [
        ...parsed.map((l) => {
          const def = mockProgrammingLanguages.find((d) => d.id === l.id);
          if (!def) return l;
          return {
            ...l,
            gradeId: l.gradeId || def.gradeId,
            termId: def.gradeId === 'grade-2' ? 'all' : l.termId || def.termId,
          };
        }),
        ...missing,
      ];
    }
  } catch (e) {
    logger.error('Error hydrating curriculum data', e);
  }

  return { units, cumulativeExams, programmingLanguages };
}

export function clearCurriculumStorage(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CURRICULUM_STORAGE_KEYS.units);
  localStorage.removeItem(CURRICULUM_STORAGE_KEYS.cumulativeExams);
  localStorage.removeItem(CURRICULUM_STORAGE_KEYS.programmingLanguages);
}

export function saveCurriculumKey(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    logger.error('Error saving curriculum to storage', e);
  }
}
