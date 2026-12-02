import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import type { StudentProgress } from '@/shared/types';
import {
  AcademicSemesterId,
  DEFAULT_ACTIVE_SEMESTER,
  isTermLockedForGrade,
} from '@/lib/academicTermPolicy';
import {
  type AccessControlPolicy,
  DEFAULT_ACCESS_CONTROL_POLICY,
  getExamAccessOverride,
  getTrackAccessOverride,
  getUnitAccessOverride,
  isEntryAdminLocked,
  resolveAdminLockReason,
} from '@/lib/accessControlPolicy';
import type { QuizDefinition } from './quizCatalog';

export interface UserAuthContext {
  id: string;
  email: string;
  role: 'student' | 'admin';
  subscription_type?: string;
  subscribed_unit_ids?: string;
}

function authorizeSequentialPrerequisites(
  quiz: QuizDefinition,
  serverProgress: StudentProgress | null | undefined,
): { allowed: boolean; status: number; error?: string; message?: string } {
  const completedLessons = serverProgress?.completedLessons || [];
  const completedUnitExams = serverProgress?.completedUnitExams || [];
  const completedTopics = serverProgress?.completedTopics || [];

  if (quiz.kind === 'lesson') {
    const unit = mockUnits.find((u) => u.id === quiz.unitId);
    const lesson = unit?.lessons.find((l) => l.id === quiz.id);
    if (!unit || !lesson) {
      return { allowed: false, status: 404, error: 'not_found', message: 'الدرس غير موجود.' };
    }
    if (lesson.order > 1) {
      const prevLesson = unit.lessons.find((l) => l.order === lesson.order - 1);
      if (!prevLesson || !completedLessons.includes(prevLesson.id)) {
        return {
          allowed: false,
          status: 403,
          error: 'sequence_locked',
          message: 'يجب إكمال الدرس السابق واجتياز اختباره أولاً لفتح هذا الدرس.',
        };
      }
    }
    return { allowed: true, status: 200 };
  }

  if (quiz.kind === 'unit_exam') {
    const unit = mockUnits.find((u) => u.id === quiz.id);
    if (!unit) {
      return { allowed: false, status: 404, error: 'not_found', message: 'الوحدة غير موجودة.' };
    }
    const allDone = unit.lessons.every((l) => completedLessons.includes(l.id));
    if (!allDone) {
      return {
        allowed: false,
        status: 403,
        error: 'sequence_locked',
        message: 'يجب إكمال جميع دروس الوحدة أولاً لفتح اختبار نهاية الوحدة.',
      };
    }
    return { allowed: true, status: 200 };
  }

  if (quiz.kind === 'cumulative_exam') {
    const exam = mockCumulativeExams.find((e) => e.id === quiz.id);
    if (!exam) {
      return {
        allowed: false,
        status: 404,
        error: 'not_found',
        message: 'الامتحان التراكمي غير موجود.',
      };
    }
    const allRequiredUnitsPassed = exam.requiredUnitIds.every((uId) =>
      completedUnitExams.includes(uId),
    );
    if (!allRequiredUnitsPassed) {
      return {
        allowed: false,
        status: 403,
        error: 'sequence_locked',
        message: 'يجب اجتياز اختبارات الوحدات المطلوبة أولاً لفتح الامتحان التراكمي.',
      };
    }
    return { allowed: true, status: 200 };
  }

  if (quiz.kind === 'topic') {
    const lang = mockProgrammingLanguages.find((l) => l.id === quiz.languageId);
    const topic = lang?.topics.find((t) => t.id === quiz.id);
    if (!lang || !topic) {
      return {
        allowed: false,
        status: 404,
        error: 'not_found',
        message: 'الموضوع البرمجي غير موجود.',
      };
    }
    if (topic.order > 1) {
      const prevTopic = lang.topics.find((t) => t.order === topic.order - 1);
      if (!prevTopic || !completedTopics.includes(prevTopic.id)) {
        return {
          allowed: false,
          status: 403,
          error: 'sequence_locked',
          message: 'يجب استكمال الموضوع البرمجي السابق واجتياز اختباره أولاً.',
        };
      }
    }
    return { allowed: true, status: 200 };
  }

  if (quiz.kind === 'topic_cumulative') {
    const rawTopicId = quiz.id.replace(/^cum-/, '');
    if (!completedTopics.includes(rawTopicId)) {
      return {
        allowed: false,
        status: 403,
        error: 'sequence_locked',
        message: 'يجب استكمال الموضوع البرمجي واجتياز اختبار فهمه أولاً لفتح الأسئلة التراكمية.',
      };
    }
    return { allowed: true, status: 200 };
  }

  return { allowed: true, status: 200 };
}

export function authorizeQuiz(
  user: UserAuthContext | null | undefined,
  quiz: QuizDefinition | null | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
  serverProgress?: StudentProgress | null,
): { allowed: boolean; status: number; error?: string; message?: string } {
  if (!quiz) {
    return { allowed: false, status: 404, error: 'not_found', message: 'الاختبار غير موجود.' };
  }

  if (user?.role === 'admin') {
    return { allowed: true, status: 200 };
  }

  const unitOverride = quiz.unitId ? getUnitAccessOverride(accessPolicy, quiz.unitId) : undefined;
  const trackOverride = quiz.languageId
    ? getTrackAccessOverride(accessPolicy, quiz.languageId)
    : undefined;
  const examOverride =
    quiz.kind === 'cumulative_exam' ? getExamAccessOverride(accessPolicy, quiz.id) : undefined;

  const primaryOverride =
    quiz.kind === 'cumulative_exam'
      ? examOverride
      : quiz.kind === 'topic' || quiz.kind === 'topic_cumulative'
        ? trackOverride
        : unitOverride;

  if (primaryOverride?.mode === 'locked') {
    return {
      allowed: false,
      status: 403,
      error: 'admin_locked',
      message: resolveAdminLockReason(primaryOverride),
    };
  }

  if (quiz.kind === 'cumulative_exam') {
    const exam = mockCumulativeExams.find((e) => e.id === quiz.id);
    if (
      exam &&
      exam.requiredUnitIds.some((uId) =>
        isEntryAdminLocked(getUnitAccessOverride(accessPolicy, uId)),
      )
    ) {
      return {
        allowed: false,
        status: 403,
        error: 'admin_locked',
        message: 'الامتحان التراكمي مقفل لأن إحدى الوحدات المرتبطة به مغلقة من الإدارة.',
      };
    }
  }

  if (quiz.isFreePreview) {
    if (
      primaryOverride?.mode !== 'free_preview' &&
      isTermLockedForGrade(quiz.gradeId, quiz.semesterId, activeSemester)
    ) {
      return {
        allowed: false,
        status: 403,
        error: 'term_locked',
        message: 'محتوى واختبارات الترم الثاني مقفولة حالياً أثناء الفصل الدراسي الأول.',
      };
    }
    return { allowed: true, status: 200 };
  }

  if (!user) {
    return {
      allowed: false,
      status: 401,
      error: 'unauthorized',
      message: 'يرجى تسجيل الدخول للوصول إلى هذا الاختبار.',
    };
  }

  if (primaryOverride?.mode === 'free_preview') return { allowed: true, status: 200 };

  if (isTermLockedForGrade(quiz.gradeId, quiz.semesterId, activeSemester)) {
    return {
      allowed: false,
      status: 403,
      error: 'term_locked',
      message: 'محتوى واختبارات الترم الثاني مقفولة حالياً أثناء الفصل الدراسي الأول.',
    };
  }

  const subType = user.subscription_type || 'none';
  let userUnits: string[] = [];
  try {
    userUnits = JSON.parse(user.subscribed_unit_ids || '[]');
  } catch {
    userUnits = [];
  }

  const hasTerm = subType === 'term';
  const hasUnit = quiz.unitId ? userUnits.includes(quiz.unitId) : false;
  const hasTrack = quiz.languageId
    ? userUnits.includes(`track-${quiz.languageId}`) || hasTerm
    : false;

  if (quiz.kind === 'cumulative_exam' || quiz.kind === 'topic_cumulative') {
    if (!hasTerm) {
      return {
        allowed: false,
        status: 403,
        error: 'subscription_required',
        message: 'الامتحانات التراكمية تتطلب اشتراك الترم الكامل.',
      };
    }
    return authorizeSequentialPrerequisites(quiz, serverProgress);
  }

  if (quiz.kind === 'topic') {
    if (!hasTerm && !hasTrack) {
      return {
        allowed: false,
        status: 403,
        error: 'subscription_required',
        message: 'اختبارات المسار البرمجي تتطلب اشتراكاً سارياً بالمسار أو الترم الكامل.',
      };
    }
    return authorizeSequentialPrerequisites(quiz, serverProgress);
  }

  if (quiz.kind === 'lesson' || quiz.kind === 'unit_exam') {
    if (!hasTerm && !hasUnit) {
      return {
        allowed: false,
        status: 403,
        error: 'subscription_required',
        message: 'هذا المحتوى يتطلب اشتراكاً سارياً بالوحدة أو الترم.',
      };
    }
    return authorizeSequentialPrerequisites(quiz, serverProgress);
  }

  return authorizeSequentialPrerequisites(quiz, serverProgress);
}
