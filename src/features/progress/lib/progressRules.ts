import { StudentProgress, Unit, CumulativeExam, ProgrammingLanguage } from '@/shared/types';
import { AcademicSemesterId, DEFAULT_ACTIVE_SEMESTER } from '@/lib/academicTermPolicy';
import {
  type AccessControlPolicy,
  DEFAULT_ACCESS_CONTROL_POLICY,
  getUnitAccessOverride,
  isEntryAdminLocked,
  isExamEffectiveTermLocked,
} from '@/lib/accessControlPolicy';
import {
  allowDemoUnlock,
  isExamAdminLocked,
  isExamFreePreview,
  isPracticalTrackTermLocked,
  isTrackAdminLocked,
  isTrackFreePreview,
  isUnitAdminLocked,
  isUnitFreePreview,
  isUnitTermLocked,
} from './progressAccess';

export * from './progressAccess';
export * from './progressCalculations';

export function isLessonCompleted(progress: StudentProgress, lessonId: string): boolean {
  return progress.completedLessons.includes(lessonId);
}

export function isLessonLocked(
  progress: StudentProgress,
  lessonId: string,
  unitId: string,
  units: Unit[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  const unit = units.find((u) => u.id === unitId);
  if (!unit) return true;
  if (isUnitAdminLocked(unit, accessPolicy)) return true;
  if (isUnitFreePreview(unit, accessPolicy)) return false;
  if (isUnitTermLocked(unit, activeSemester, accessPolicy)) return true;
  if (allowDemoUnlock(demoUnlockAll)) return false;

  const hasTermSubscription = progress.subscriptionType === 'term';
  const hasUnitSubscription = (progress.subscribedUnitIds || []).includes(unitId);

  const lesson = unit.lessons.find((l) => l.id === lessonId);
  if (!lesson) return true;

  if (hasTermSubscription || hasUnitSubscription) {
    if (lesson.order === 1) return false;
    const prevLesson = unit.lessons.find((l) => l.order === lesson.order - 1);
    if (!prevLesson) return true;
    return !progress.completedLessons.includes(prevLesson.id);
  }

  return !(unit.order === 1 && lesson.order === 1);
}

export function isUnitExamCompleted(progress: StudentProgress, unitId: string): boolean {
  return progress.completedUnitExams.includes(unitId);
}

export function isUnitExamLocked(
  progress: StudentProgress,
  unitId: string,
  units: Unit[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  const unit = units.find((u) => u.id === unitId);
  if (!unit) return true;
  if (isUnitAdminLocked(unit, accessPolicy)) return true;
  if (isUnitFreePreview(unit, accessPolicy)) return false;
  if (isUnitTermLocked(unit, activeSemester, accessPolicy)) return true;
  if (allowDemoUnlock(demoUnlockAll)) return false;

  const hasTermSubscription = progress.subscriptionType === 'term';
  const hasUnitSubscription = (progress.subscribedUnitIds || []).includes(unitId);
  if (!hasTermSubscription && !hasUnitSubscription) return true;

  return !unit.lessons.every((l) => progress.completedLessons.includes(l.id));
}

export function isCumulativeExamCompleted(progress: StudentProgress, examId: string): boolean {
  return progress.completedCumulativeExams.includes(examId);
}

export function isCumulativeExamLocked(
  progress: StudentProgress,
  examId: string,
  cumulativeExams: CumulativeExam[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  const exam = cumulativeExams.find((e) => e.id === examId);
  if (!exam) return true;
  if (isExamAdminLocked(exam, accessPolicy)) return true;
  if (isExamFreePreview(exam, accessPolicy)) return false;
  if (isExamEffectiveTermLocked(exam, activeSemester, accessPolicy)) return true;
  if (
    exam.requiredUnitIds.some((uId) => isEntryAdminLocked(getUnitAccessOverride(accessPolicy, uId)))
  ) {
    return true;
  }
  if (allowDemoUnlock(demoUnlockAll)) return false;
  if (progress.subscriptionType !== 'term') return true;

  return !exam.requiredUnitIds.every((uId) => progress.completedUnitExams.includes(uId));
}

export function isTopicCompleted(progress: StudentProgress, topicId: string): boolean {
  return progress.completedTopics.includes(topicId);
}

export function isTopicLocked(
  progress: StudentProgress,
  topicId: string,
  languageId: string,
  programmingLanguages: ProgrammingLanguage[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  const language = programmingLanguages.find((l) => l.id === languageId);
  if (!language) return true;
  if (isTrackAdminLocked(language, accessPolicy)) return true;
  if (isTrackFreePreview(language, accessPolicy)) return false;
  if (isPracticalTrackTermLocked(language, activeSemester, accessPolicy)) return true;
  if (allowDemoUnlock(demoUnlockAll)) return false;

  const topic = language.topics.find((t) => t.id === topicId);
  if (!topic) return true;

  // Decision 1.6: Topic 1 (order === 1) in each programming track is an intended free preview.
  if (topic.order === 1) return false;

  const hasTermSubscription = progress.subscriptionType === 'term';
  const hasTrackSubscription = (progress.subscribedUnitIds || []).includes(`track-${languageId}`);
  if (!hasTermSubscription && !hasTrackSubscription) return true;

  const prevTopic = language.topics.find((t) => t.order === topic.order - 1);
  if (!prevTopic) return true;

  return !progress.completedTopics.includes(prevTopic.id);
}

export function isTopicCumulativeCompleted(progress: StudentProgress, topicId: string): boolean {
  const rawId = topicId.replace(/^cum-/, '');
  return progress.completedTopicCumulative.includes(rawId);
}

export function isTopicCumulativeLocked(
  progress: StudentProgress,
  topicId: string,
  languageId?: string,
  programmingLanguages?: ProgrammingLanguage[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): boolean {
  if (!languageId || !programmingLanguages) return true;
  const language = programmingLanguages.find((l) => l.id === languageId);
  if (!language) return true;
  if (isTrackAdminLocked(language, accessPolicy)) return true;
  if (isTrackFreePreview(language, accessPolicy)) return false;
  if (isPracticalTrackTermLocked(language, activeSemester, accessPolicy)) return true;
  if (allowDemoUnlock(demoUnlockAll)) return false;
  if (progress.subscriptionType !== 'term') return true;

  const topic = language.topics.find((t) => t.id === topicId);
  if (!topic) return true;

  return !progress.completedTopics.includes(topic.id);
}
