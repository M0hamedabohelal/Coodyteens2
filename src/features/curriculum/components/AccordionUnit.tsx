import React, { memo, useMemo, useState } from 'react';
import { Unit, Lesson, ExamResult } from '@/shared/types';
import { CheckCircle2, ChevronDown, FileText, Lock, Play } from 'lucide-react';
import { UnitIcon } from './UnitIcon';
import { LessonRow } from './lesson/LessonRow';
import { UnitExamCard } from './exam/UnitExamCard';

export interface AccordionUnitProps {
  unit: Unit;
  defaultExpanded?: boolean;
  forceExpanded?: boolean;
  termLocked?: boolean;
  adminLocked?: boolean;
  adminLockReason?: string;
  freePreview?: boolean;
  isLessonLocked: (lessonId: string, unitId: string) => boolean;
  isLessonCompleted: (lessonId: string) => boolean;
  isUnitExamLocked: (unitId: string) => boolean;
  isUnitExamCompleted: (unitId: string) => boolean;
  examResults?: Record<string, ExamResult>;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectLessonQuiz?: (lesson: Lesson) => void;
  onSelectLessonPdf?: (lesson: Lesson) => void;
  onStartUnitExam: (unit: Unit) => void;
}

export const AccordionUnit: React.FC<AccordionUnitProps> = memo(({
  unit,
  defaultExpanded = true,
  forceExpanded = false,
  termLocked = false,
  adminLocked = false,
  adminLockReason,
  freePreview = false,
  isLessonLocked,
  isLessonCompleted,
  isUnitExamLocked,
  isUnitExamCompleted,
  onSelectLesson,
  onSelectLessonQuiz,
  onSelectLessonPdf,
  onStartUnitExam,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded && !adminLocked);
  const isExpanded = forceExpanded || expanded;

  const { completedLessonsCount, totalLessons, progressPercent } = useMemo(() => {
    const done = unit.lessons.filter((l) => isLessonCompleted(l.id)).length;
    const total = unit.lessons.length;
    return {
      completedLessonsCount: done,
      totalLessons: total,
      progressPercent: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [unit.lessons, isLessonCompleted]);
  const examDone = isUnitExamCompleted(unit.id);
  const examLocked = isUnitExamLocked(unit.id);

  const panelId = `unit-panel-${unit.id}`;

  return (
    <div
      className={`rounded-panel border border-[var(--line)] bg-[var(--surface)] shadow-nile-1 overflow-hidden transition-all duration-300 border-s-4 ${
        adminLocked
          ? 'border-s-[var(--gold)]/60 opacity-90'
          : examDone
            ? 'border-s-[var(--success)]'
            : !examLocked
              ? 'border-s-[var(--primary)]'
              : 'border-s-[var(--line)]'
      }`}
    >
      <h2 className="m-0">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          onClick={() => setExpanded(!expanded)}
          className="w-full text-start p-4 sm:p-5 cursor-pointer hover:bg-[var(--bg-alt)]/50 transition-colors flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]/40"
        >
          <span className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <UnitIcon unitNumber={unit.unitNumber} />

            <span className="space-y-1 min-w-0 block">
              <span className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-block px-3 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold">
                  الوحدة {unit.unitNumber}
                </span>
                {!adminLocked && freePreview && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-success/10 text-[var(--success)] border border-success/25 text-xs font-bold">
                    متاح مجاناً للجميع
                  </span>
                )}
              </span>

              <span className="block text-sm sm:text-base lg:text-lg font-bold text-[var(--ink)] truncate sm:whitespace-normal">
                {unit.title}
              </span>

              <span className="flex items-center gap-3 pt-0.5 text-xs font-bold text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Play
                    className="w-3.5 h-3.5 fill-[var(--primary)] text-[var(--primary)] rtl:rotate-180"
                    aria-hidden="true"
                  />
                  <span>{totalLessons} دروس</span>
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                  <span>اختبار الوحدة</span>
                </span>
              </span>
            </span>
          </span>

          <span className="flex items-center gap-3 sm:gap-4 shrink-0">
            {adminLocked ? (
              <span
                title={adminLockReason}
                className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[var(--gold)]/10 text-[var(--gold-ink)] border border-[var(--gold)]/30 font-bold text-xs"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>مغلق من الإدارة</span>
              </span>
            ) : termLocked ? (
              <span className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] font-bold text-xs">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>مغلق — الترم الثاني</span>
              </span>
            ) : examDone ? (
              <span className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25 font-bold text-xs shadow-2xs">
                <span>مكتملة</span>
                <CheckCircle2
                  className="w-4 h-4 fill-[var(--success)] text-[var(--surface)]"
                  aria-hidden="true"
                />
              </span>
            ) : (
              <span className="flex flex-col items-start gap-1">
                <span className="text-xs sm:text-sm font-bold text-[var(--ink)]">
                  {progressPercent}%
                </span>
                <span className="block w-24 sm:w-32 md:w-36 h-2 bg-[var(--bg-alt)] rounded-full overflow-hidden border border-[var(--line)]">
                  <span
                    className="block h-full bg-[var(--success)] rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </span>
                <span className="text-xs font-bold text-[var(--ink-muted)]">
                  {completedLessonsCount} من {totalLessons} دروس
                </span>
              </span>
            )}

            <span className="w-9 h-9 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center transition-all hover:opacity-90 shrink-0">
              <ChevronDown
                aria-hidden="true"
                className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
              />
            </span>
          </span>
        </button>
      </h2>

      {isExpanded && (
        <div
          id={panelId}
          className="p-3.5 sm:p-5 bg-[var(--surface)] space-y-2.5 sm:space-y-3 border-t border-[var(--line)]/60 animate-fade-in"
        >
          {unit.lessons.map((lesson) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              completed={isLessonCompleted(lesson.id)}
              locked={isLessonLocked(lesson.id, unit.id)}
              onSelectLesson={onSelectLesson}
              onSelectLessonQuiz={onSelectLessonQuiz}
              onSelectLessonPdf={onSelectLessonPdf}
            />
          ))}

          <UnitExamCard
            unit={unit}
            examDone={examDone}
            examLocked={examLocked}
            termLocked={termLocked}
            onStartUnitExam={onStartUnitExam}
          />
        </div>
      )}
    </div>
  );
});
