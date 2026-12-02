'use client';

import { useCallback, useMemo } from 'react';
import { StudentProgress } from '@/shared/types';
import { type AcademicSemesterId } from '@/lib/academicTermPolicy';
import {
  type AccessControlPolicy,
  isExamEffectiveTermLocked,
  isTrackEffectiveTermLocked,
  isUnitEffectiveTermLocked,
} from '@/lib/accessControlPolicy';
import {
  isLessonLocked as checkLessonLocked,
  isLessonCompleted as checkLessonCompleted,
  isUnitExamLocked as checkUnitExamLocked,
  isUnitExamCompleted as checkUnitExamCompleted,
  isCumulativeExamLocked as checkCumulativeExamLocked,
  isCumulativeExamCompleted as checkCumulativeExamCompleted,
  isTopicLocked as checkTopicLocked,
  isTopicCompleted as checkTopicCompleted,
  isTopicCumulativeLocked as checkTopicCumulativeLocked,
  isTopicCumulativeCompleted as checkTopicCumulativeCompleted,
  getTheoreticalProgress as calcTheoreticalProgress,
  getPracticalProgress as calcPracticalProgress,
} from '../lib/progressRules';
import type { ProgrammingLanguage, Unit, CumulativeExam } from '@/shared/types';
import { useProgressAccess } from './useProgressAccess';

export interface ProgressDerivedInputs {
  progress: StudentProgress;
  units: Unit[];
  cumulativeExams: CumulativeExam[];
  programmingLanguages: ProgrammingLanguage[];
  activeSemester: AcademicSemesterId;
  accessPolicy: AccessControlPolicy;
  effectiveDemoUnlock: boolean;
  activeGradeId: string;
}

/**
 * All progress-derived selectors, memoized so their identities only change
 * when their inputs change. The ProgressProvider spreads these into a
 * memoized context value, so consumers do not re-render on unrelated
 * provider renders.
 */
export function useProgressDerived({
  progress,
  units,
  cumulativeExams,
  programmingLanguages,
  activeSemester,
  accessPolicy,
  effectiveDemoUnlock,
  activeGradeId,
}: ProgressDerivedInputs) {
  // Access-policy selectors live in useProgressAccess (same memoization).
  const access = useProgressAccess({
    units,
    cumulativeExams,
    programmingLanguages,
    activeSemester,
    accessPolicy,
  });
  const { isUnitAdminLocked, isExamAdminLocked, isTrackAdminLocked } = access;

  const isLessonLocked = useCallback(
    (lessonId: string, unitId: string) =>
      checkLessonLocked(
        progress,
        lessonId,
        unitId,
        units,
        effectiveDemoUnlock,
        activeSemester,
        accessPolicy,
      ),
    [progress, units, effectiveDemoUnlock, activeSemester, accessPolicy],
  );
  const isLessonCompleted = useCallback(
    (lessonId: string) => checkLessonCompleted(progress, lessonId),
    [progress],
  );
  const isUnitExamLocked = useCallback(
    (unitId: string) =>
      checkUnitExamLocked(
        progress,
        unitId,
        units,
        effectiveDemoUnlock,
        activeSemester,
        accessPolicy,
      ),
    [progress, units, effectiveDemoUnlock, activeSemester, accessPolicy],
  );
  const isUnitExamCompleted = useCallback(
    (unitId: string) => checkUnitExamCompleted(progress, unitId),
    [progress],
  );
  const isCumulativeExamLocked = useCallback(
    (examId: string) =>
      checkCumulativeExamLocked(
        progress,
        examId,
        cumulativeExams,
        effectiveDemoUnlock,
        activeSemester,
        accessPolicy,
      ),
    [progress, cumulativeExams, effectiveDemoUnlock, activeSemester, accessPolicy],
  );
  const isCumulativeExamCompleted = useCallback(
    (examId: string) => checkCumulativeExamCompleted(progress, examId),
    [progress],
  );
  const isTopicLocked = useCallback(
    (topicId: string, languageId: string) =>
      checkTopicLocked(
        progress,
        topicId,
        languageId,
        programmingLanguages,
        effectiveDemoUnlock,
        activeSemester,
        accessPolicy,
      ),
    [progress, programmingLanguages, effectiveDemoUnlock, activeSemester, accessPolicy],
  );
  const isTopicCompleted = useCallback(
    (topicId: string) => checkTopicCompleted(progress, topicId),
    [progress],
  );
  const isTopicCumulativeLocked = useCallback(
    (topicId: string, languageId: string) =>
      checkTopicCumulativeLocked(
        progress,
        topicId,
        languageId,
        programmingLanguages,
        effectiveDemoUnlock,
        activeSemester,
        accessPolicy,
      ),
    [progress, programmingLanguages, effectiveDemoUnlock, activeSemester, accessPolicy],
  );
  const isTopicCumulativeCompleted = useCallback(
    (topicId: string) => checkTopicCumulativeCompleted(progress, topicId),
    [progress],
  );

  const gradeUnits = useMemo(() => {
    // (E4) No fallback to the full list: when every unit of the active
    // grade is admin-locked (or the grade simply has none here), the
    // grade has zero units — returning all units would leak the other
    // grade's items into this grade's progress and dashboard.
    return units.filter(
      (u) =>
        u.gradeId === activeGradeId &&
        !isUnitEffectiveTermLocked(u, activeSemester, accessPolicy) &&
        !isUnitAdminLocked(u.id),
    );
  }, [units, activeGradeId, activeSemester, accessPolicy, isUnitAdminLocked]);

  const gradeExams = useMemo(
    () =>
      cumulativeExams.filter(
        (e) =>
          e.gradeId === activeGradeId &&
          !isExamEffectiveTermLocked(e, activeSemester, accessPolicy) &&
          !isExamAdminLocked(e.id),
      ),
    [cumulativeExams, activeGradeId, activeSemester, accessPolicy, isExamAdminLocked],
  );

  const gradeLanguages = useMemo(() => {
    // (E4) Same as gradeUnits above: no fallback to all languages.
    return programmingLanguages.filter(
      (l) =>
        l.gradeId === activeGradeId &&
        !isTrackEffectiveTermLocked(l, activeSemester, accessPolicy) &&
        !isTrackAdminLocked(l.id),
    );
  }, [programmingLanguages, activeGradeId, activeSemester, accessPolicy, isTrackAdminLocked]);

  const getTheoreticalProgress = useCallback(
    (): number => calcTheoreticalProgress(progress, gradeUnits, gradeExams),
    [progress, gradeUnits, gradeExams],
  );

  const getPracticalProgress = useCallback(
    (): number => calcPracticalProgress(progress, gradeLanguages),
    [progress, gradeLanguages],
  );

  const getOverallProgress = useCallback((): number => {
    // Grade-1 tracks ship with no topics yet, so the practical component
    // has no items: exclude it from the average instead of counting it as
    // 0, which used to cap overall progress at 50% for grade-1 students.
    const theoreticalItems =
      new Set(gradeUnits.flatMap((u) => u.lessons.map((l) => l.id))).size +
      gradeUnits.length +
      gradeExams.length;
    const practicalItems =
      new Set(gradeLanguages.flatMap((l) => l.topics.map((t) => t.id))).size * 2;
    const theoretical = getTheoreticalProgress();
    const practical = getPracticalProgress();
    if (theoreticalItems === 0 && practicalItems === 0) return 0;
    if (theoreticalItems === 0) return practical;
    if (practicalItems === 0) return theoretical;
    return Math.round((theoretical + practical) / 2);
  }, [gradeUnits, gradeExams, gradeLanguages, getTheoreticalProgress, getPracticalProgress]);

  const recentResults = useMemo(
    () =>
      Object.values(progress.examResults || {}).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    [progress.examResults],
  );

  const isUnitPurchased = useCallback(
    (unitId: string): boolean =>
      effectiveDemoUnlock ||
      progress.subscriptionType === 'term' ||
      (progress.subscribedUnitIds || []).includes(unitId),
    [effectiveDemoUnlock, progress.subscriptionType, progress.subscribedUnitIds],
  );

  return {
    ...access,
    isLessonLocked,
    isLessonCompleted,
    isUnitExamLocked,
    isUnitExamCompleted,
    isCumulativeExamLocked,
    isCumulativeExamCompleted,
    isTopicLocked,
    isTopicCompleted,
    isTopicCumulativeLocked,
    isTopicCumulativeCompleted,
    getTheoreticalProgress,
    getPracticalProgress,
    getOverallProgress,
    recentResults,
    isUnitPurchased,
  };
}

export type ProgressDerived = ReturnType<typeof useProgressDerived>;
