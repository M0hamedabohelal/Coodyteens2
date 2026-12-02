import React from 'react';
import { Lesson, ExamResult } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import { Button } from '@/shared/ui/forms/Button';
import { Lock, ArrowLeft, RotateCcw } from 'lucide-react';
import { QuizIcon } from '@/shared/icons/QuizIcon';

export interface LessonQuizCardProps {
  lesson: Lesson;
  unitNumber: number;
  isCompleted: boolean;
  isLocked: boolean;
  examResult?: ExamResult;
  onSelect: (lesson: Lesson) => void;
}

export const LessonQuizCard: React.FC<LessonQuizCardProps> = ({
  lesson,
  isCompleted,
  isLocked,
  examResult,
  onSelect,
}) => {
  const isCurrent = !isCompleted && !isLocked;

  return (
    <div className="relative sm:ms-6 transition-all duration-200">
      {/* Decorative vertical branch line for visual hierarchy */}
      <div className="hidden sm:block absolute -top-3 start-6 w-0.5 h-3 bg-[var(--line)]" />

      <Card
        padding="sm"
        hoverable={!isLocked}
        className={`transition-all duration-200 border ${
          isCompleted
            ? 'border-success/25 dark:border-success/30 bg-success/10 dark:bg-success/10'
            : isCurrent
              ? 'border-accent/50 dark:border-accent/30 ring-2 ring-accent/15 bg-[var(--surface)] shadow-soft-sm'
              : 'opacity-70 bg-[var(--bg-alt)]/70 border-[var(--line)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-1">
          {/* Content Info */}
          <div className="flex items-center gap-3">
            {/* Status Icon */}
            <div className="shrink-0">
              {isCompleted ? (
                <div className="w-9 h-9 rounded-xl bg-success/10 text-success dark:bg-success/15 flex items-center justify-center">
                  <QuizIcon className="w-6 h-6" />
                </div>
              ) : isLocked ? (
                <div className="w-9 h-9 rounded-xl bg-[var(--bg-alt)] text-[var(--ink-muted)] dark:bg-[var(--bg-alt)] dark:text-[var(--ink-muted)] flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold">
                  <QuizIcon className="w-6 h-6" />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <Badge variant={isCompleted ? 'success' : isCurrent ? 'purple' : 'muted'} size="sm">
                  اختبار درس {lesson.lessonNumber}
                </Badge>
                <span className="text-xs text-ink-muted">{lesson.questions.length} أسئلة</span>
                {isCompleted && examResult && (
                  <span className="text-xs font-bold text-success">
                    النتيجة: {examResult.percentage}%
                  </span>
                )}
              </div>

              <h4
                className={`text-xs sm:text-sm font-bold transition-colors ${
                  isLocked
                    ? 'text-ink-muted'
                    : isCompleted
                      ? 'text-[var(--ink)]'
                      : 'text-[var(--ink)] hover:text-accent'
                }`}
              >
                اختبار المفاهيم الأساسية: {lesson.title}
              </h4>
            </div>
          </div>

          {/* Action Button */}
          <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
            {isCompleted ? (
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                icon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={() => onSelect(lesson)}
                className="sm:w-auto text-xs py-1.5"
              >
                إعادة الاختبار
              </Button>
            ) : isLocked ? (
              <Button
                variant="ghost"
                size="sm"
                disabled
                fullWidth
                icon={<Lock className="w-3.5 h-3.5" />}
                className="sm:w-auto text-xs py-1.5 text-[var(--ink-muted)]"
              >
                أكمل الدرس أولاً
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                fullWidth
                icon={<ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />}
                iconPosition="end"
                onClick={() => onSelect(lesson)}
                className="sm:w-auto text-xs py-1.5 bg-accent hover:bg-accent/90 border-transparent shadow-sm"
              >
                بدء اختبار الدرس
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
