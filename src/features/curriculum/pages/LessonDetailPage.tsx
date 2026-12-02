import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { LockedNotice } from '@/shared/ui/feedback/LockedNotice';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { Button } from '@/shared/ui/forms/Button';
import { QuizIcon } from '@/shared/icons/QuizIcon';
import { resolveAdminLockReason } from '@/lib/accessControlPolicy';
import { LessonContentSections } from '@/features/curriculum/components/lesson/LessonContentSections';

export interface LessonDetailPageProps {
  lessonId: string;
  initialSection?: 'video' | 'pdf';
  onNavigate: (path: string, param?: string) => void;
}

export const LessonDetailPage: React.FC<LessonDetailPageProps> = ({
  lessonId,
  initialSection,
  onNavigate,
}) => {
  const { getLessonById } = useCurriculum();
  const {
    isUnitTermLocked,
    isUnitAdminLocked = () => false,
    isUnitFreePreview = () => false,
    getUnitOverride = () => ({ mode: 'default' as const }),
    isLessonLocked,
    isLessonCompleted,
    isUnitPurchased,
    progress,
    setLastActive,
  } = useProgress();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const shouldScrollToPdf =
      initialSection === 'pdf' ||
      window.location.hash.includes('section=pdf') ||
      sessionStorage.getItem('scroll_to_section') === 'summary-section';

    if (shouldScrollToPdf) {
      sessionStorage.removeItem('scroll_to_section');
      const timer = setTimeout(() => {
        document
          .getElementById('summary-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [lessonId, initialSection]);

  const lessonData = getLessonById(lessonId);

  useEffect(() => {
    if (lessonData && !isLessonLocked(lessonData.lesson.id, lessonData.unit.id)) {
      setLastActive({
        type: 'lesson',
        id: lessonData.lesson.id,
        title: lessonData.lesson.title,
        subtitle: `${lessonData.unit.title} • الدرس ${lessonData.lesson.lessonNumber}`,
        link: `/curriculum/lesson/${lessonData.lesson.id}`,
      });
    }
  }, [lessonId]);

  if (!lessonData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-[var(--ink)]">الدرس غير موجود</h1>
        <Button variant="primary" onClick={() => onNavigate('/curriculum')}>
          العودة للمنهج النظري
        </Button>
      </div>
    );
  }

  const { lesson, unit } = lessonData;
  const termLocked = isUnitTermLocked(unit.id);
  const adminLocked = isUnitAdminLocked(unit.id);
  const unitFreeOverride = isUnitFreePreview(unit.id);
  const unitOverride = getUnitOverride(unit.id);
  const unitPurchased = isUnitPurchased(unit.id);
  const isFreePreview = (unit.order === 1 && lesson.order === 1) || unitFreeOverride;
  const locked = isLessonLocked(lesson.id, unit.id);
  const completed = isLessonCompleted(lesson.id);
  const quizResult = progress.examResults[lesson.id];

  const sortedLessons = [...unit.lessons].sort((a, b) => a.order - b.order);
  const currentIdx = sortedLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? sortedLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx !== -1 && currentIdx < sortedLessons.length - 1
      ? sortedLessons[currentIdx + 1]
      : null;
  const nextLessonLocked = nextLesson ? isLessonLocked(nextLesson.id, unit.id) : true;

  if (locked) {
    const subscriptionLocked = !adminLocked && !termLocked && !isFreePreview && !unitPurchased;
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          variant={
            adminLocked || termLocked ? 'term' : subscriptionLocked ? 'subscription' : 'sequence'
          }
          title={
            adminLocked
              ? `الوحدة ${unit.unitNumber}: ${unit.title} مغلقة من الإدارة`
              : `الدرس ${lesson.lessonNumber}: ${lesson.title} مغلق حالياً`
          }
          reason={
            adminLocked
              ? resolveAdminLockReason(unitOverride)
              : termLocked
                ? 'هذا الدرس ضمن محتوى الفصل الدراسي الثاني، وهو مغلق بالكامل حالياً أثناء الترم الأول.'
                : subscriptionLocked
                  ? `هذا الدرس متاح ضمن باقة "${unit.title}" أو باقة الترم الكامل. فعّل اشتراكك للوصول الفوري إلى الشروحات والاختبارات.`
                  : 'أكمل الدرس السابق واختباره أولاً لفتح هذا الدرس.'
          }
          recommendedAction={
            adminLocked
              ? 'العودة للمنهج النظري'
              : subscriptionLocked
                ? 'استعراض باقات الاشتراك'
                : prevLesson
                  ? `الانتقال للدرس ${prevLesson.lessonNumber}`
                  : 'العودة للمنهج ومتابعة الدرس المتاح'
          }
          onAction={() =>
            onNavigate(
              adminLocked
                ? '/curriculum'
                : subscriptionLocked
                  ? '/pricing'
                  : prevLesson
                    ? `/curriculum/lesson/${prevLesson.id}`
                    : '/curriculum',
            )
          }
          secondaryActionLabel={
            !adminLocked && (subscriptionLocked || prevLesson) ? 'العودة للمنهج النظري' : undefined
          }
          onSecondaryAction={
            !adminLocked && (subscriptionLocked || prevLesson)
              ? () => onNavigate('/curriculum')
              : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in transition-all duration-300 max-w-5xl">
      <Breadcrumb
        items={[
          { label: 'المنهج النظري', onClick: () => onNavigate('/curriculum') },
          { label: unit.title, onClick: () => onNavigate('/curriculum') },
          { label: `الدرس ${lesson.lessonNumber}: ${lesson.title}`, active: true },
        ]}
        onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
      />

      <div className="p-5 sm:p-8 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-heading font-semibold text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
              الوحدة {unit.unitNumber}: {unit.title}
            </span>
            <span className="px-3 py-1 rounded-full bg-[var(--bg-alt)] text-[var(--ink-muted)] font-heading font-medium text-xs">
              الدرس {lesson.lessonNumber}
            </span>
            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--bg-alt)] text-[var(--ink-muted)] font-mono text-xs">
              <Clock className="w-3.5 h-3.5" />
              {lesson.durationMinutes} دقيقة
            </span>
            {completed && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-success/10 text-success font-heading font-semibold text-xs border border-success/20">
                <CheckCircle2 className="w-3.5 h-3.5" />
                تم اجتياز اختبار الدرس ({quizResult?.percentage || 100}%)
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-bold text-[var(--ink)] tracking-tight">
            {lesson.title}
          </h1>
        </div>
      </div>

      <div className="space-y-10">
        <LessonContentSections lesson={lesson} />

        <div className="rounded-card bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all hover:border-[var(--primary)]/50">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center shadow-lg shadow-[var(--primary)]/20 shrink-0">
              <QuizIcon className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-semibold bg-[var(--primary-soft)] text-[var(--primary)]">
                  الخطوة التالية
                </span>
                {completed && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-semibold bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25">
                    تم الاجتياز سابقاً ({quizResult?.percentage || 100}%) ✓
                  </span>
                )}
              </div>

              <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)]">
                اختبار درس: {lesson.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-stretch sm:self-center">
            <Button
              variant="primary"
              size="md"
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onNavigate(`/curriculum/quiz/${lesson.id}`)}
              className="w-full sm:w-auto text-xs"
            >
              {completed ? 'إعادة اختبار الدرس' : 'ابدأ اختبار الدرس الآن'}
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--line)]/70">
          {prevLesson ? (
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowRight className="w-4 h-4 rtl:rotate-0" />}
              onClick={() => onNavigate(`/curriculum/lesson/${prevLesson.id}`)}
            >
              الدرس السابق: {prevLesson.lessonNumber}
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              icon={<ArrowRight className="w-4 h-4 rtl:rotate-0" />}
              onClick={() => onNavigate('/curriculum')}
            >
              العودة للوحدات
            </Button>
          )}

          {nextLesson && !nextLessonLocked && (
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onNavigate(`/curriculum/lesson/${nextLesson.id}`)}
            >
              الدرس التالي: {nextLesson.lessonNumber}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
