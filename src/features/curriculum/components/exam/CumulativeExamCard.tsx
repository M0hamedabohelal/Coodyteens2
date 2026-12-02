import React, { memo } from 'react';
import { ArrowLeft, Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { CumulativeExam } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import { Button } from '@/shared/ui/forms/Button';

interface CumulativeExamCardProps {
  exam: CumulativeExam;
  isGrade1: boolean;
  completed: boolean;
  locked: boolean;
  examAdminLocked: boolean;
  examFreePreview: boolean;
  examTermLocked: boolean;
  onSelectCumulativeExam: (examId: string) => void;
}

export const CumulativeExamCard: React.FC<CumulativeExamCardProps> = memo(({
  exam,
  isGrade1,
  completed,
  locked,
  examAdminLocked,
  examFreePreview,
  examTermLocked,
  onSelectCumulativeExam,
}) => (
  <div className="py-2">
    <Card
      padding="lg"
      className={`border-2 transition-all duration-300 ${
        completed
          ? 'border-success/40 bg-success/10 dark:bg-success/10'
          : !locked
            ? 'border-[var(--accent)]/50 bg-[var(--surface)] ring-2 ring-[var(--accent)]/15 shadow-soft'
            : 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/60 opacity-75'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              completed
                ? 'bg-success/10 text-success dark:bg-success/15'
                : !locked
                  ? 'bg-[var(--accent)] text-white dark:text-[var(--bg)] shadow-md shadow-[var(--accent)]/20'
                  : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]'
            }`}
          >
            {completed ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : !locked ? (
              <Award className="w-6 h-6" />
            ) : (
              <Lock className="w-6 h-6" />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant={completed ? 'success' : !locked ? 'purple' : 'muted'}
                size="sm"
                icon={<Sparkles className="w-3 h-3" />}
              >
                {isGrade1
                  ? exam.semesterId === 'sem-1'
                    ? 'اختبار تراكمي • الترم الأول'
                    : 'اختبار تراكمي • الترم الثاني'
                  : 'اختبار تراكمي متعدد الوحدات'}
              </Badge>
              {!examAdminLocked && examFreePreview && (
                <Badge variant="success" size="sm">
                  متاح مجاناً للجميع
                </Badge>
              )}
              {completed && (
                <span className="text-xs text-success font-bold">تم الاجتياز بنجاح ✓</span>
              )}
            </div>

            <h2 className="text-base sm:text-lg font-extrabold text-[var(--ink)]">{exam.title}</h2>

            {exam.description && exam.description.trim() !== '' && (
              <p className="text-xs text-[var(--ink-muted)] max-w-xl leading-relaxed">
                {exam.description}
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
          {completed ? (
            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => onSelectCumulativeExam(exam.id)}
              className="sm:w-auto"
            >
              مراجعة الاختبار
            </Button>
          ) : locked ? (
            <Button
              variant="ghost"
              size="md"
              disabled
              fullWidth
              icon={<Lock className="w-4 h-4" />}
              className="sm:w-auto text-[var(--ink-muted)]"
            >
              {examAdminLocked
                ? 'مغلق من الإدارة'
                : examTermLocked
                  ? 'الترم الثاني مغلق حالياً'
                  : 'أكمل الوحدات السابقة أولاً'}
            </Button>
          ) : (
            <Button
              variant="accent"
              size="md"
              fullWidth
              className="sm:w-auto shadow-md"
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onSelectCumulativeExam(exam.id)}
            >
              بدء الاختبار التراكمي
            </Button>
          )}
        </div>
      </div>
    </Card>
  </div>
));
