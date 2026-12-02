import React, { memo } from 'react';
import { BookOpen, Check, FileText, HelpCircle, Lock, Play } from 'lucide-react';
import { Lesson } from '@/shared/types';
import { isValidPdfUrl } from '@/shared/lib';

interface LessonRowProps {
  lesson: Lesson;
  completed: boolean;
  locked: boolean;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectLessonQuiz?: (lesson: Lesson) => void;
  onSelectLessonPdf?: (lesson: Lesson) => void;
}

export const LessonRow: React.FC<LessonRowProps> = memo(({
  lesson,
  completed,
  locked,
  onSelectLesson,
  onSelectLessonQuiz,
  onSelectLessonPdf,
}) => {
  const isCurrent = !completed && !locked;
  const hasRealPdf = isValidPdfUrl(lesson.pdfUrl);
  const hasRealVideo = Boolean(lesson.videoUrl);

  return (
    <div
      className={`p-3 sm:p-3.5 rounded-xl border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 ${
        isCurrent
          ? 'bg-[var(--primary-soft)]/45 border-[var(--primary)]/35 shadow-2xs'
          : completed
            ? 'bg-[var(--surface)] border-[var(--line)] hover:border-[var(--primary)]/35 shadow-2xs'
            : 'bg-[var(--bg-alt)]/75 border-[var(--line)]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {isCurrent ? (
          <div className="w-6 h-6 rounded-full bg-[var(--primary)] text-white dark:text-[var(--bg)] flex items-center justify-center text-xs font-bold shrink-0 shadow-xs">
            {lesson.lessonNumber}
          </div>
        ) : (
          <span className="text-xs sm:text-sm font-bold text-[var(--ink-muted)] w-5 text-center shrink-0">
            {lesson.lessonNumber}
          </span>
        )}

        {completed ? (
          <div className="w-5 h-5 rounded-full bg-[var(--success)] text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
        ) : locked ? (
          <Lock className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
        ) : null}

        <h3
          className={`text-xs sm:text-sm font-bold truncate sm:whitespace-normal ${
            isCurrent
              ? 'text-[var(--primary)] font-extrabold'
              : completed
                ? 'text-[var(--ink)]'
                : 'text-[var(--ink-muted)]'
          }`}
        >
          {lesson.title}
        </h3>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 self-end md:self-center flex-wrap sm:flex-nowrap">
        {locked ? (
          <span
            title="أكمل الدرس السابق واختباره أولاً لفتح هذا الدرس"
            aria-label="الدرس مقفل — أكمل الدرس السابق واختباره أولاً لفتح هذا الدرس"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-alt)] border border-[var(--line)]/70 text-[var(--ink-muted)] text-xs font-semibold"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>مقفل</span>
          </span>
        ) : (
          <>
            <button
              onClick={() =>
                onSelectLessonQuiz ? onSelectLessonQuiz(lesson) : onSelectLesson(lesson)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/35 text-[var(--ink)] text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <span>أسئلة</span>
              <HelpCircle className="w-3.5 h-3.5 text-[var(--primary)]" />
            </button>

            {hasRealPdf && (
              <button
                onClick={() => {
                  sessionStorage.setItem('scroll_to_section', 'summary-section');
                  if (onSelectLessonPdf) {
                    onSelectLessonPdf(lesson);
                  } else {
                    onSelectLesson(lesson);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/35 text-[var(--ink)] text-xs font-bold transition-all shadow-2xs cursor-pointer"
              >
                <span>ملخص</span>
                <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
              </button>
            )}

            {isCurrent ? (
              <button
                onClick={() => onSelectLesson(lesson)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-[var(--bg)] text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                <span>متابعة</span>
                {hasRealVideo ? (
                  <Play className="w-3.5 h-3.5 fill-current rtl:rotate-180" />
                ) : (
                  <BookOpen className="w-3.5 h-3.5" />
                )}
              </button>
            ) : (
              <button
                onClick={() => onSelectLesson(lesson)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/50 text-[var(--ink)] text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <span>{hasRealVideo ? 'شاهد' : 'ابدأ'}</span>
                {hasRealVideo ? (
                  <Play className="w-3.5 h-3.5 fill-[var(--primary)] text-[var(--primary)] rtl:rotate-180" />
                ) : (
                  <BookOpen className="w-3.5 h-3.5 text-[var(--primary)]" />
                )}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
});
