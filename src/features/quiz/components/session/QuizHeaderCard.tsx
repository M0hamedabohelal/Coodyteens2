'use client';

import React from 'react';
import { Clock, Flag } from 'lucide-react';
import { Question } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import { ProgressBar } from '@/shared/ui/display/ProgressBar';

function formatTimer(totalSecs: number) {
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

interface QuizHeaderCardProps {
  title: string;
  subtitle?: string;
  passingScorePercentage: number;
  secondsRemaining: number | null;
  currentIndex: number;
  totalQuestions: number;
  answeredCount: number;
  flaggedCount: number;
  progressPercent: number;
  questions: Question[];
  answers: Record<string, number>;
  flaggedIds: Record<string, boolean>;
  onJumpToQuestion: (index: number) => void;
}

export const QuizHeaderCard: React.FC<QuizHeaderCardProps> = ({
  title,
  subtitle,
  passingScorePercentage,
  secondsRemaining,
  currentIndex,
  totalQuestions,
  answeredCount,
  flaggedCount,
  progressPercent,
  questions,
  answers,
  flaggedIds,
  onJumpToQuestion,
}) => {
  const isLowTime = secondsRemaining !== null && secondsRemaining <= 60;

  return (
    <Card padding="md" className="border border-[var(--line)] bg-[var(--surface)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)]/60 pb-4 mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant="purple" size="sm">
              اختبار تفاعلي
            </Badge>
            {subtitle && <span className="text-xs text-[var(--ink-muted)]">• {subtitle}</span>}
            <span className="text-[11px] text-[var(--ink-muted)] bg-[var(--bg-alt)] px-2 py-0.5 rounded-md">
              نسبة النجاح: {passingScorePercentage}%
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--ink)]">{title}</h2>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center">
          {secondsRemaining !== null && (
            <div
              aria-live="polite"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-xs font-bold transition-colors ${
                isLowTime
                  ? 'bg-[var(--danger)]/10 border-[var(--danger)]/30 text-[var(--danger)] animate-pulse'
                  : 'bg-[var(--bg-alt)] border-[var(--line)] text-[var(--ink)]'
              }`}
              title="الوقت المتبقي لانتهاء الاختبار"
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span dir="ltr">{formatTimer(secondsRemaining)}</span>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-muted)]">
            <span className="p-2 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              السؤال {currentIndex + 1} من {totalQuestions}
            </span>
          </div>
        </div>
      </div>

      <ProgressBar
        value={progressPercent}
        size="sm"
        showLabel
        label={`تمت الإجابة على ${answeredCount} من ${totalQuestions} أسئلة`}
      />

      <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-[var(--line)]/50 overflow-x-auto pb-1">
        {questions.map((q, idx) => {
          const isAnswered = answers[q.id] !== undefined;
          const isCurrent = idx === currentIndex;
          const isFlagged = Boolean(flaggedIds[q.id]);

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onJumpToQuestion(idx)}
              aria-label={`الانتقال للسؤال ${idx + 1}${isFlagged ? ' (مُعلّم للمراجعة)' : ''}`}
              className={`relative w-7 h-7 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                isCurrent
                  ? 'bg-[var(--primary)] text-white shadow-sm ring-2 ring-[var(--primary)]/30'
                  : isFlagged
                    ? 'bg-[var(--gold)]/15 text-[var(--gold-ink)] border border-[var(--gold)]/50'
                    : isAnswered
                      ? 'bg-success/10 dark:bg-success/15 text-success border border-success/30 dark:border-success/30'
                      : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:bg-[var(--line)]'
              }`}
            >
              {idx + 1}
              {isFlagged && (
                <span className="absolute -top-1 -end-1 w-2 h-2 rounded-full bg-[var(--gold)]" />
              )}
            </button>
          );
        })}
        {flaggedCount > 0 && (
          <span className="text-xs text-[var(--gold-ink)] font-semibold ms-auto shrink-0 flex items-center gap-1">
            <Flag className="w-3 h-3 fill-current" />
            <span>{flaggedCount} للمراجعة</span>
          </span>
        )}
      </div>
    </Card>
  );
};
