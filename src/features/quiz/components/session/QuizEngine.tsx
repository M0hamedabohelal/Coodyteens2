'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Flag } from 'lucide-react';
import { ExamResult, Question, StudentProgress } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { useQuizEngine } from '@/features/quiz/model/useQuizEngine';
import { QuizHeaderCard } from '@/features/quiz/components/session/QuizHeaderCard';
import { QuizConfirmModal } from '@/features/quiz/components/session/QuizConfirmModal';

export interface QuizEngineProps {
  title: string;
  subtitle?: string;
  questions?: Question[];
  quizId: string;
  quizType: ExamResult['type'];
  passingScorePercentage?: number;
  timeLimitMinutes?: number;
  onComplete: (result: ExamResult & { progress?: StudentProgress }) => void;
  onCancel?: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({
  title,
  subtitle,
  questions = [],
  quizId,
  quizType: _quizType,
  passingScorePercentage = 60,
  timeLimitMinutes,
  onComplete,
  onCancel,
}) => {
  const {
    displayQuestions,
    isPreparing,
    preparationError,
    currentIndex,
    setCurrentIndex,
    answers,
    flaggedIds,
    showConfirmSubmit,
    setShowConfirmSubmit,
    submitError,
    setSubmitError,
    isSubmitting,
    secondsRemaining,
    totalQuestions,
    currentQuestion,
    answeredCount,
    flaggedCount,
    progressPercent,
    handleSubmit,
    handleSelectOption,
    handleToggleFlag,
    handleNext,
    handlePrevious,
  } = useQuizEngine({
    title,
    questions,
    quizId,
    timeLimitMinutes,
    onComplete,
  });

  if (isPreparing) {
    return (
      <div
        className="w-full max-w-2xl mx-auto p-8 text-center text-sm text-[var(--ink-muted)]"
        role="status"
      >
        جارٍ تجهيز الاختبار...
      </div>
    );
  }

  if (preparationError) {
    return (
      <div
        className="w-full max-w-2xl mx-auto p-6 text-center space-y-4 bg-[var(--surface)] rounded-card border border-[var(--line)]"
        role="alert"
      >
        <p className="text-sm text-[var(--danger)]">{preparationError}</p>
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel}>
            الرجوع للصفحة السابقة
          </Button>
        )}
      </div>
    );
  }

  if (!displayQuestions || displayQuestions.length === 0 || !currentQuestion) {
    return (
      <div className="w-full max-w-2xl mx-auto p-8 text-center space-y-4 bg-[var(--surface)] rounded-card border border-[var(--line)] shadow-nile-1">
        <div className="w-12 h-12 rounded-xl bg-[var(--gold)]/10 text-[var(--gold-ink)] mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-[var(--ink)]">لا توجد أسئلة متوفرة حالياً</h3>
        <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
          لم يتم رصد أي أسئلة لهذا الاختبار في قاعدة المنهج حتى الآن، أو أن بنك الأسئلة قيد التحديث
          الأكاديمي.
        </p>
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel}>
            الرجوع للصفحة السابقة
          </Button>
        )}
      </div>
    );
  }

  const isCurrentFlagged = Boolean(flaggedIds[currentQuestion.id]);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5 animate-fade-in">
      {submitError && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-xs font-semibold flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSubmitError(null)}
            className="underline text-xs shrink-0 cursor-pointer"
          >
            إخفاء
          </button>
        </div>
      )}

      <QuizHeaderCard
        title={title}
        subtitle={subtitle}
        passingScorePercentage={passingScorePercentage}
        secondsRemaining={secondsRemaining}
        currentIndex={currentIndex}
        totalQuestions={totalQuestions}
        answeredCount={answeredCount}
        flaggedCount={flaggedCount}
        progressPercent={progressPercent}
        questions={displayQuestions}
        answers={answers}
        flaggedIds={flaggedIds}
        onJumpToQuestion={setCurrentIndex}
      />

      <Card padding="lg" className="border border-[var(--line)] bg-[var(--surface)] relative">
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center font-bold text-sm shrink-0">
                {currentIndex + 1}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--ink)] leading-relaxed pt-0.5">
                {currentQuestion.text}
              </h3>
            </div>

            <button
              type="button"
              onClick={handleToggleFlag}
              aria-pressed={isCurrentFlagged}
              title={isCurrentFlagged ? 'إزالة علامة المراجعة' : 'تمييز السؤال للمراجعة لاحقاً'}
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                isCurrentFlagged
                  ? 'bg-[var(--gold)]/15 text-[var(--gold-ink)] border-[var(--gold)]/60'
                  : 'bg-[var(--bg-alt)]/70 text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              <Flag className={`w-3.5 h-3.5 ${isCurrentFlagged ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">
                {isCurrentFlagged ? 'مُعلّم للمراجعة' : 'مراجعة لاحقاً'}
              </span>
            </button>
          </div>

          <div
            className="space-y-3 pt-2"
            role="radiogroup"
            aria-label={`خيارات السؤال ${currentIndex + 1}`}
          >
            {currentQuestion.options.map((optionText, optIdx) => {
              const isSelected = answers[currentQuestion.id] === optIdx;

              return (
                <label
                  key={optIdx}
                  onClick={() => handleSelectOption(optIdx)}
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      handleSelectOption(optIdx);
                    }
                  }}
                  className={`flex items-center gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 select-none ${
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)]/40 shadow-sm'
                      : 'border-[var(--line)] hover:border-[var(--primary)]/40 hover:bg-[var(--bg-alt)]/50 bg-[var(--surface)]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'border-[var(--primary)] bg-[var(--primary)]'
                        : 'border-[var(--line)]'
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </div>

                  <span
                    className={`text-sm sm:text-base leading-relaxed flex-1 ${
                      isSelected ? 'font-bold text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {optionText}
                  </span>
                  <span className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-mono text-[var(--ink-muted)] bg-[var(--bg-alt)] border border-[var(--line)] shrink-0">
                    {optIdx + 1}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-[var(--line)]">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              icon={<ChevronRight className="w-4 h-4 rtl:rotate-0" />}
            >
              السؤال السابق
            </Button>

            {currentIndex < totalQuestions - 1 ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                icon={<ChevronLeft className="w-4 h-4 rtl:rotate-0" />}
                iconPosition="end"
              >
                السؤال التالي
              </Button>
            ) : (
              <Button
                variant="success"
                size="sm"
                onClick={() => setShowConfirmSubmit(true)}
                icon={<CheckCircle2 className="w-4 h-4" />}
                iconPosition="end"
              >
                تسليم الإجابات
              </Button>
            )}
          </div>
        </div>
      </Card>

      {showConfirmSubmit && (
        <QuizConfirmModal
          answeredCount={answeredCount}
          totalQuestions={totalQuestions}
          flaggedCount={flaggedCount}
          isSubmitting={isSubmitting}
          onConfirm={handleSubmit}
          onCancel={() => setShowConfirmSubmit(false)}
        />
      )}
    </div>
  );
};
