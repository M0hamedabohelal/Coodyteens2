'use client';

import { useCallback } from 'react';
import { type AcademicSemesterId } from '@/lib/academicTermPolicy';
import {
  type AccessControlPolicy,
  getExamAccessOverride,
  getTrackAccessOverride,
  getUnitAccessOverride,
  isEntryAdminLocked,
  isEntryFreePreview,
  isExamEffectiveTermLocked,
} from '@/lib/accessControlPolicy';
import {
  isUnitTermLocked as checkUnitTermLocked,
  isPracticalTrackTermLocked as checkTrackTermLocked,
} from '../lib/progressRules';
import type { ProgrammingLanguage, Unit, CumulativeExam } from '@/shared/types';

export interface ProgressAccessInputs {
  units: Unit[];
  cumulativeExams: CumulativeExam[];
  programmingLanguages: ProgrammingLanguage[];
  activeSemester: AcademicSemesterId;
  accessPolicy: AccessControlPolicy;
}

/**
 * Access-policy selectors for the progress context (admin locks, free
 * previews, term locks). Split out of useProgressDerived to keep both hooks
 * under the line cap; all selectors are memoized like the rest.
 */
export function useProgressAccess({
  units,
  cumulativeExams,
  programmingLanguages,
  activeSemester,
  accessPolicy,
}: ProgressAccessInputs) {
  const getUnitOverride = useCallback(
    (unitId: string) => getUnitAccessOverride(accessPolicy, unitId),
    [accessPolicy],
  );
  const getTrackOverride = useCallback(
    (languageId: string) => getTrackAccessOverride(accessPolicy, languageId),
    [accessPolicy],
  );
  const getExamOverride = useCallback(
    (examId: string) => getExamAccessOverride(accessPolicy, examId),
    [accessPolicy],
  );

  const isUnitAdminLocked = useCallback(
    (unitId: string) => isEntryAdminLocked(getUnitOverride(unitId)),
    [getUnitOverride],
  );
  const isUnitFreePreview = useCallback(
    (unitId: string) => isEntryFreePreview(getUnitOverride(unitId)),
    [getUnitOverride],
  );
  const isTrackAdminLocked = useCallback(
    (languageId: string) => isEntryAdminLocked(getTrackOverride(languageId)),
    [getTrackOverride],
  );
  const isTrackFreePreview = useCallback(
    (languageId: string) => isEntryFreePreview(getTrackOverride(languageId)),
    [getTrackOverride],
  );
  const isExamAdminLocked = useCallback(
    (examId: string) => isEntryAdminLocked(getExamOverride(examId)),
    [getExamOverride],
  );
  const isExamFreePreview = useCallback(
    (examId: string) => isEntryFreePreview(getExamOverride(examId)),
    [getExamOverride],
  );

  const isUnitTermLocked = useCallback(
    (unitId: string) =>
      checkUnitTermLocked(units.find((u) => u.id === unitId), activeSemester, accessPolicy),
    [units, activeSemester, accessPolicy],
  );
  const isExamTermLocked = useCallback(
    (examId: string) =>
      isExamEffectiveTermLocked(
        cumulativeExams.find((e) => e.id === examId),
        activeSemester,
        accessPolicy,
      ),
    [cumulativeExams, activeSemester, accessPolicy],
  );
  const isTrackTermLocked = useCallback(
    (languageId: string) =>
      checkTrackTermLocked(
        programmingLanguages.find((l) => l.id === languageId),
        activeSemester,
        accessPolicy,
      ),
    [programmingLanguages, activeSemester, accessPolicy],
  );

  return {
    getUnitOverride,
    getTrackOverride,
    getExamOverride,
    isUnitAdminLocked,
    isUnitFreePreview,
    isTrackAdminLocked,
    isTrackFreePreview,
    isExamAdminLocked,
    isExamFreePreview,
    isUnitTermLocked,
    isExamTermLocked,
    isTrackTermLocked,
  };
}

export type ProgressAccess = ReturnType<typeof useProgressAccess>;
