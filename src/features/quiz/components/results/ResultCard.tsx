import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ExamResult, Question } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { XCircle, Award, RotateCcw, ArrowLeft, Calendar, Sparkles, HelpCircle } from 'lucide-react';
import { QuestionReviewList } from './QuestionReviewList';

export interface ResultCardProps {
  result: ExamResult;
  questions?: Question[];
  onRetry?: () => void;
  onContinue: () => void;
  continueLabel?: string;
  onReviewLesson?: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  questions = [],
  onRetry,
  onContinue,
  continueLabel = 'متابعة التعلم',
  onReviewLesson,
}) => {
  const isExcellent = result.percentage >= 80;
  const isPassed = result.passed;
  const passingScorePercentage = result.passingScorePercentage || 60;

  useEffect(() => {
    if (isExcellent) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // Safe fallback
      }
    }
  }, [isExcellent]);

  const correctCount = result.score;
  const wrongCount = result.totalQuestions - result.score;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Top Main Result Banner */}
      <Card
        padding="lg"
        className={`border-2 text-center relative overflow-hidden ${
          isPassed
            ? 'border-[var(--success)]/35 bg-[var(--surface)]'
            : 'border-[var(--danger)]/35 bg-[var(--surface)]'
        }`}
      >
        {/* Badge Icon */}
        <div
          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-md ${
            isPassed ? 'bg-[var(--success)] text-white' : 'bg-[var(--danger)] text-white'
          }`}
        >
          {isPassed ? <Award className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
        </div>

        <div className="flex items-center justify-center gap-2 mb-2">
          {isPassed ? (
            <Badge variant="success" size="md" icon={<Sparkles className="w-3.5 h-3.5" />}>
              اجتياز ناجح ومتميز
            </Badge>
          ) : (
            <Badge variant="danger" size="md">
              يحتاج إلى مراجعة إضافية
            </Badge>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] mb-1">{result.title}</h2>

        <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-md mx-auto mb-6">
          {isPassed
            ? 'مبروك! لقد اجتزت التقييم بنجاح، وتم فتح المحتوى التالي تلقائياً في مسارك الدراسي.'
            : `لم تحقق النسبة المطلوبة للاجتياز (${passingScorePercentage}%). ننصحك بمراجعة شرح وملخص الدرس والمحاولة مرة أخرى.`}
        </p>

        {/* Score Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto mb-6">
          <div className="p-3 bg-[var(--bg-alt)]/70 rounded-xl border border-[var(--line)]">
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">
              النسبة المئوية
            </span>
            <span
              className={`text-2xl font-bold ${
                isPassed ? 'text-[var(--success)]' : 'text-[var(--danger)]'
              }`}
            >
              {result.percentage}%
            </span>
          </div>

          <div className="p-3 bg-[var(--bg-alt)]/70 rounded-xl border border-[var(--line)]">
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">
              الدرجة المحققة
            </span>
            <span className="text-2xl font-bold text-[var(--ink)]">
              {correctCount}{' '}
              <span className="text-xs text-[var(--ink-muted)] font-normal">
                / {result.totalQuestions}
              </span>
            </span>
          </div>

          <div className="p-3 bg-[var(--bg-alt)]/70 rounded-xl border border-[var(--line)]">
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">
              إجابات صحيحة
            </span>
            <span className="text-2xl font-bold text-[var(--success)]">{correctCount}</span>
          </div>

          <div className="p-3 bg-[var(--bg-alt)]/70 rounded-xl border border-[var(--line)]">
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">
              إجابات خاطئة
            </span>
            <span className="text-2xl font-bold text-[var(--danger)]">{wrongCount}</span>
          </div>
        </div>

        {/* Date and actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-[var(--line)]">
          {isPassed ? (
            <>
              {onRetry && (
                <Button
                  variant="outline"
                  size="md"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={onRetry}
                  className="w-full sm:w-auto"
                >
                  إعادة الاختبار للتحسين
                </Button>
              )}

              <Button
                variant="primary"
                size="md"
                icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
                iconPosition="end"
                onClick={onContinue}
                className="w-full sm:w-auto"
              >
                {continueLabel}
              </Button>
            </>
          ) : (
            <>
              {onRetry && (
                <Button
                  variant="primary"
                  size="md"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={onRetry}
                  className="w-full sm:w-auto"
                >
                  إعادة المحاولة الآن
                </Button>
              )}

              {onReviewLesson && (
                <Button
                  variant="outline"
                  size="md"
                  onClick={onReviewLesson}
                  className="w-full sm:w-auto"
                >
                  العودة لمراجعة الدرس
                </Button>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--ink-muted)] mt-4">
          <Calendar className="w-3.5 h-3.5" />
          <span>تاريخ التقييم: {result.date}</span>
        </div>
      </Card>

      {/* Detailed Question Review Section */}
      {questions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--ink)] flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[var(--primary)]" />
              مراجعة الأسئلة والإجابات النموذجية
            </h3>
            <span className="text-xs text-[var(--ink-muted)]">
              {questions.length} أسئلة مع التفسير العلمي
            </span>
          </div>

          <QuestionReviewList questions={questions} result={result} />
        </div>
      )}
    </div>
  );
};
