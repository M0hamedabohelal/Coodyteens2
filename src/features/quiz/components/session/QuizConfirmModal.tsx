'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';

interface QuizConfirmModalProps {
  answeredCount: number;
  totalQuestions: number;
  flaggedCount: number;
  isSubmitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const QuizConfirmModal: React.FC<QuizConfirmModalProps> = ({
  answeredCount,
  totalQuestions,
  flaggedCount,
  isSubmitting,
  onConfirm,
  onCancel,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
    role="dialog"
    aria-modal="true"
  >
    <Card
      padding="lg"
      className="w-full max-w-md shadow-2xl border border-[var(--line)] bg-[var(--surface)] text-center"
    >
      <div className="w-12 h-12 rounded-2xl bg-[var(--gold)]/10 text-[var(--gold-ink)] mx-auto flex items-center justify-center mb-4">
        <AlertCircle className="w-6 h-6" />
      </div>

      <h3 className="text-lg font-bold text-[var(--ink)] mb-2">تأكيد تسليم الاختبار</h3>

      <div className="text-sm text-[var(--ink-muted)] mb-6 leading-relaxed space-y-1.5">
        {answeredCount < totalQuestions ? (
          <span className="text-[var(--danger)] font-semibold block">
            تنبيه: أجبت على {answeredCount} فقط من أصل {totalQuestions} أسئلة!
          </span>
        ) : (
          <p>لقد أجبت على جميع الأسئلة. هل أنت متأكد من تسليم الإجابات وعرض النتيجة النهائية؟</p>
        )}
        {flaggedCount > 0 && (
          <span className="text-[var(--gold-ink)] font-semibold text-xs block">
            ملاحظة: لديك {flaggedCount} أسئلة مُعلّمة للمراجعة.
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button variant="primary" fullWidth onClick={onConfirm} disabled={isSubmitting}>
          {isSubmitting ? 'جارٍ التقييم...' : 'نعم، تسليم الاختبار'}
        </Button>
        <Button variant="outline" fullWidth onClick={onCancel} disabled={isSubmitting}>
          مراجعة الأسئلة
        </Button>
      </div>
    </Card>
  </div>
);
