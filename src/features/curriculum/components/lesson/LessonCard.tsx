import React from 'react';
import { Lesson } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import { Button } from '@/shared/ui/forms/Button';
import { FileText, Lock, ArrowLeft, Clock } from 'lucide-react';
import { LessonIcon } from '@/shared/icons/LessonIcon';

export interface LessonCardProps {
  lesson: Lesson;
  isCompleted: boolean;
  isLocked: boolean;
  isCurrent?: boolean;
  onSelect: (lesson: Lesson) => void;
}

export const LessonCard: React.FC<LessonCardProps> = ({
  lesson,
  isCompleted,
  isLocked,
  isCurrent,
  onSelect,
}) => {
  return (
    <Card
      padding="md"
      hoverable={!isLocked}
      className={`transition-all duration-200 border ${
        isCurrent
          ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/15 bg-[var(--surface)]'
          : isLocked
            ? 'bg-[var(--bg-alt)]/75 border-[var(--line)]'
            : 'bg-[var(--surface)] border-[var(--line)] hover:border-[var(--primary)]/40'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left/Content info */}
        <div className="flex items-start gap-3.5">
          {/* Status Indicator Icon */}
          <div className="shrink-0 mt-0.5">
            {isCompleted ? (
              <div className="w-9 h-9 rounded-xl bg-[var(--success)]/12 text-[var(--success)] flex items-center justify-center">
                <LessonIcon className="w-5 h-5" />
              </div>
            ) : isLocked ? (
              <div className="w-9 h-9 rounded-xl bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
                <LessonIcon className="w-5 h-5" />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-bold text-[var(--ink-muted)]">
                الدرس {lesson.lessonNumber}
              </span>
              {isCurrent && (
                <Badge variant="primary" size="sm">
                  متاح الآن
                </Badge>
              )}
            </div>

            <h3
              className={`text-sm sm:text-base font-bold transition-colors ${
                isLocked
                  ? 'text-[var(--ink-muted)]'
                  : 'text-[var(--ink)] hover:text-[var(--primary)]'
              }`}
            >
              {lesson.title}
            </h3>

            {/* Media Indicators */}
            <div className="flex items-center gap-3 mt-2.5 text-xs text-[var(--ink-muted)]">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                {lesson.durationMinutes} دقيقة
              </span>
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
                شرح تفصيلي واختبار
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
          {isCompleted ? (
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => onSelect(lesson)}
              className="sm:w-auto"
            >
              مراجعة الدرس
            </Button>
          ) : isLocked ? (
            <Button
              variant="ghost"
              size="sm"
              disabled
              fullWidth
              icon={<Lock className="w-3.5 h-3.5" />}
              className="sm:w-auto text-[var(--ink-muted)]"
            >
              أكمل السابق أولاً
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              fullWidth
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onSelect(lesson)}
              className="sm:w-auto"
            >
              ابدأ الدرس
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
