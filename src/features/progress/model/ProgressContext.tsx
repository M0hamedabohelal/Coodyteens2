'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { StudentProgress, ExamResult } from '@/shared/types';
import { useCurriculum } from '@/features/curriculum';
import { useAuth } from '@/features/auth';
import { usePricing } from '@/features/billing/model/PricingContext';
import { type AcademicSemesterId } from '@/lib/academicTermPolicy';
import {
  type AccessControlEntry,
  type AccessControlPolicy,
} from '@/lib/accessControlPolicy';
import { isDevEnv, useProgressSync } from './useProgressSync';
import { useProgressDerived } from './useProgressDerived';

export { sanitizeCachedDisplayProgress } from './progressStorage';

interface ProgressContextType {
  progress: StudentProgress;
  isHydrated: boolean;
  activeSemester: AcademicSemesterId;
  isTerm2Locked: boolean;
  accessPolicy: AccessControlPolicy;
  getUnitOverride: (unitId: string) => AccessControlEntry;
  getTrackOverride: (languageId: string) => AccessControlEntry;
  getExamOverride: (examId: string) => AccessControlEntry;
  isUnitAdminLocked: (unitId: string) => boolean;
  isUnitFreePreview: (unitId: string) => boolean;
  isTrackAdminLocked: (languageId: string) => boolean;
  isTrackFreePreview: (languageId: string) => boolean;
  isExamAdminLocked: (examId: string) => boolean;
  isExamFreePreview: (examId: string) => boolean;
  setSelectedGradeId: (gradeId: string) => void;
  isUnitTermLocked: (unitId: string) => boolean;
  isExamTermLocked: (examId: string) => boolean;
  isTrackTermLocked: (languageId: string) => boolean;
  isLessonLocked: (lessonId: string, unitId: string) => boolean;
  isLessonCompleted: (lessonId: string) => boolean;
  isUnitExamLocked: (unitId: string) => boolean;
  isUnitExamCompleted: (unitId: string) => boolean;
  isCumulativeExamLocked: (examId: string) => boolean;
  isCumulativeExamCompleted: (examId: string) => boolean;
  isTopicLocked: (topicId: string, languageId: string) => boolean;
  isTopicCompleted: (topicId: string) => boolean;
  isTopicCumulativeLocked: (topicId: string, languageId: string) => boolean;
  isTopicCumulativeCompleted: (topicId: string) => boolean;
  refreshProgress: () => Promise<StudentProgress | null>;
  applyServerProgress: (serverProgress?: StudentProgress | null) => void;
  setLastActive: (item: StudentProgress['lastActiveItem']) => void;
  resetProgress: () => void;
  demoUnlockAll: boolean;
  toggleDemoUnlockAll: () => void;
  getTheoreticalProgress: () => number;
  getPracticalProgress: () => number;
  getOverallProgress: () => number;
  recentResults: ExamResult[];
  isUnitPurchased: (unitId: string) => boolean;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { units, cumulativeExams, programmingLanguages } = useCurriculum();
  const { user, isReady } = useAuth();
  const { activeSemester, isTerm2Locked, accessPolicy } = usePricing();
  const {
    progress,
    isHydrated,
    demoUnlockAll,
    refreshProgress,
    applyServerProgress,
    setSelectedGradeId,
    setLastActive,
    resetProgress,
    toggleDemoUnlockAll,
  } = useProgressSync(user, isReady);

  const effectiveDemoUnlock = isDevEnv && demoUnlockAll;
  const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';

  // Memoized selectors (see useProgressDerived): without them, every provider
  // render handed every consumer a new value object and ~30 new function
  // identities, re-rendering the whole app. Destructured (not `derived.*`) so
  // the value below only changes when a selector identity actually changes.
  const {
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
  } = useProgressDerived({
    progress,
    units,
    cumulativeExams,
    programmingLanguages,
    activeSemester,
    accessPolicy,
    effectiveDemoUnlock,
    activeGradeId,
  });

  const value = useMemo<ProgressContextType>(
    () => ({
      progress,
      isHydrated,
      activeSemester,
      isTerm2Locked,
      accessPolicy,
      getUnitOverride,
      getTrackOverride,
      getExamOverride,
      isUnitAdminLocked,
      isUnitFreePreview,
      isTrackAdminLocked,
      isTrackFreePreview,
      isExamAdminLocked,
      isExamFreePreview,
      setSelectedGradeId,
      isUnitTermLocked,
      isExamTermLocked,
      isTrackTermLocked,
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
      refreshProgress,
      applyServerProgress,
      setLastActive,
      resetProgress,
      demoUnlockAll: effectiveDemoUnlock,
      toggleDemoUnlockAll,
      getTheoreticalProgress,
      getPracticalProgress,
      getOverallProgress,
      recentResults,
      isUnitPurchased,
    }),
    [
      progress,
      isHydrated,
      activeSemester,
      isTerm2Locked,
      accessPolicy,
      getUnitOverride,
      getTrackOverride,
      getExamOverride,
      isUnitAdminLocked,
      isUnitFreePreview,
      isTrackAdminLocked,
      isTrackFreePreview,
      isExamAdminLocked,
      isExamFreePreview,
      setSelectedGradeId,
      isUnitTermLocked,
      isExamTermLocked,
      isTrackTermLocked,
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
      refreshProgress,
      applyServerProgress,
      setLastActive,
      resetProgress,
      effectiveDemoUnlock,
      toggleDemoUnlockAll,
      getTheoreticalProgress,
      getPracticalProgress,
      getOverallProgress,
      recentResults,
      isUnitPurchased,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export const useOptionalProgress = () => useContext(ProgressContext);

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used within a ProgressProvider');
  return context;
};

export default ProgressProvider;
