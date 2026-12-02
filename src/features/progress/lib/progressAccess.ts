import { StudentProgress, Unit, CumulativeExam, ProgrammingLanguage } from '@/shared/types';
import { AcademicSemesterId, DEFAULT_ACTIVE_SEMESTER } from '@/lib/academicTermPolicy';
import {
  type AccessControlPolicy,
  DEFAULT_ACCESS_CONTROL_POLICY,
  getExamAccessOverride,
  getTrackAccessOverride,
  getUnitAccessOverride,
  isEntryAdminLocked,
  isEntryFreePreview,
  isTrackEffectiveTermLocked,
  isUnitEffectiveTermLocked,
} from '@/lib/accessControlPolicy';

export function isUnitTermLocked(
  unit: Pick<Unit, 'id' | 'gradeId' | 'semesterId'> | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  return isUnitEffectiveTermLocked(unit, activeSemester, accessPolicy);
}

export function isUnitAdminLocked(
  unit: Pick<Unit, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  return Boolean(unit && isEntryAdminLocked(getUnitAccessOverride(accessPolicy, unit.id)));
}

export function isUnitFreePreview(
  unit: Pick<Unit, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  return Boolean(unit && isEntryFreePreview(getUnitAccessOverride(accessPolicy, unit.id)));
}

export function isPracticalTrackTermLocked(
  language: Pick<ProgrammingLanguage, 'id' | 'gradeId' | 'termId'> | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  return isTrackEffectiveTermLocked(language, activeSemester, accessPolicy);
}

export function isTrackAdminLocked(
  language: Pick<ProgrammingLanguage, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  return Boolean(language && isEntryAdminLocked(getTrackAccessOverride(accessPolicy, language.id)));
}

export function isTrackFreePreview(
  language: Pick<ProgrammingLanguage, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  return Boolean(language && isEntryFreePreview(getTrackAccessOverride(accessPolicy, language.id)));
}

export function isExamAdminLocked(
  exam: Pick<CumulativeExam, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  return Boolean(exam && isEntryAdminLocked(getExamAccessOverride(accessPolicy, exam.id)));
}

export function isExamFreePreview(
  exam: Pick<CumulativeExam, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  return Boolean(exam && isEntryFreePreview(getExamAccessOverride(accessPolicy, exam.id)));
}

export const emptyProgress: StudentProgress = {
  selectedGradeId: 'grade-2',
  completedLessons: [],
  completedUnitExams: [],
  completedCumulativeExams: [],
  completedTopics: [],
  completedTopicCumulative: [],
  examResults: {},
  lastActiveItem: undefined,
  subscriptionType: 'none',
  subscribedUnitIds: [],
};

export function migrateProgress(data: StudentProgress | null | undefined): StudentProgress {
  if (!data) return emptyProgress;
  const cleanedTopicCumulative = Array.from(
    new Set((data.completedTopicCumulative || []).map((id) => id.replace(/^cum-/, ''))),
  );
  return {
    ...emptyProgress,
    ...data,
    completedLessons: data.completedLessons || [],
    completedUnitExams: data.completedUnitExams || [],
    completedCumulativeExams: data.completedCumulativeExams || [],
    completedTopics: data.completedTopics || [],
    completedTopicCumulative: cleanedTopicCumulative,
    examResults: data.examResults || {},
    subscriptionType: data.subscriptionType || 'none',
    subscribedUnitIds: data.subscribedUnitIds || [],
  };
}

export function allowDemoUnlock(demoUnlockAll: boolean): boolean {
  return demoUnlockAll && process.env.NODE_ENV !== 'production';
}
