import React from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { ExamResult, Question } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';

interface QuestionReviewListProps {
  questions: Question[];
  result: ExamResult;
}

export const QuestionReviewList: React.FC<QuestionReviewListProps> = ({ questions, result }) => (
  <div className="space-y-3">
    {questions.map((q, idx) => {
      const studentAnswerIdx = result.answers[q.id];
      const explanation = result.explanations?.[q.id];
      // The server reports per-question correctness (`isCorrect`) on every
      // attempt — even when the answer key is withheld after a fail. That
      // is the single source of truth for the badge: comparing the
      // display-order student answer against `q.correctOptionIndex`
      // (original order, or absent after prepare strips it) marked correct
      // answers as wrong on failed attempts.
      const correctIdx = explanation?.correctOptionIndex ?? q.correctOptionIndex;
      const explanationText = explanation?.explanation || q.explanation;
      const isCorrect =
        typeof explanation?.isCorrect === 'boolean'
          ? explanation.isCorrect
          : studentAnswerIdx !== undefined &&
            correctIdx !== undefined &&
            studentAnswerIdx === correctIdx;

      return (
        <Card
          key={q.id}
          padding="md"
          className={`border transition-all ${
            isCorrect
              ? 'border-[var(--success)]/35 bg-[var(--surface)]'
              : 'border-[var(--danger)]/35 bg-[var(--danger)]/[0.03]'
          }`}
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center ${
                  isCorrect
                    ? 'bg-[var(--success)]/15 text-[var(--success)]'
                    : 'bg-[var(--danger)]/15 text-[var(--danger)]'
                }`}
              >
                {idx + 1}
              </span>
              <span className="text-xs font-bold text-[var(--ink-muted)]">السؤال {idx + 1}</span>
            </div>

            <Badge variant={isCorrect ? 'success' : 'danger'} size="sm">
              {isCorrect ? 'إجابة صحيحة ✓' : 'إجابة غير صحيحة ✗'}
            </Badge>
          </div>

          <h4 className="text-sm font-bold text-[var(--ink)] mb-3 leading-relaxed">{q.text}</h4>

          <div className="space-y-1.5 mb-3 text-xs">
            {q.options.map((opt, oIdx) => {
              const isChosen = studentAnswerIdx === oIdx;
              const isTheRightOne = correctIdx === oIdx;
              // (E1) When the server withholds the answer key after a
              // failed attempt, correctIdx is undefined and isTheRightOne
              // is false for every option — but `isCorrect` (the server's
              // per-question verdict) is still known. A chosen answer the
              // server marked correct must never be struck through in red:
              // it is the student's correct answer, not a wrong one.
              const isChosenCorrect = isChosen && isCorrect;

              let optClasses = 'border-[var(--line)] bg-[var(--bg-alt)]/50 text-[var(--ink-muted)]';
              if (isTheRightOne || isChosenCorrect) {
                optClasses =
                  'border-[var(--success)]/50 bg-[var(--success)]/10 text-[var(--ink)] font-bold';
              } else if (isChosen && !isTheRightOne) {
                optClasses =
                  'border-[var(--danger)]/50 bg-[var(--danger)]/10 text-[var(--danger)] line-through';
              }

              return (
                <div
                  key={oIdx}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${optClasses}`}
                >
                  <span>{opt}</span>
                  <span className="shrink-0 flex items-center gap-1 font-semibold text-xs">
                    {isTheRightOne && (
                      <span className="text-[var(--success)] flex items-center gap-0.5">
                        <Check className="w-3.5 h-3.5" /> الإجابة النموذجية
                      </span>
                    )}
                    {isChosenCorrect && !isTheRightOne && (
                      <span className="text-[var(--success)] flex items-center gap-0.5">
                        <Check className="w-3.5 h-3.5" /> إجابتك الصحيحة
                      </span>
                    )}
                    {isChosen && !isTheRightOne && !isCorrect && (
                      <span className="text-[var(--danger)] flex items-center gap-0.5">
                        <X className="w-3.5 h-3.5" /> إجابتك
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          {explanationText && (
            <div className="p-3 bg-[var(--bg-alt)]/80 rounded-xl text-xs text-[var(--ink-muted)] border border-[var(--line)] flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--ink)]">التفسير والشرح: </strong>
                <span>{explanationText}</span>
              </div>
            </div>
          )}
        </Card>
      );
    })}
  </div>
);
