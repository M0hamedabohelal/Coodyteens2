import React, { memo } from 'react';
import { Award, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { Unit } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import { Button } from '@/shared/ui/forms/Button';

interface UnitExamCardProps {
  unit: Unit;
  examDone: boolean;
  examLocked: boolean;
  termLocked: boolean;
  onStartUnitExam: (unit: Unit) => void;
}

export const UnitExamCard: React.FC<UnitExamCardProps> = memo(({
  unit,
  examDone,
  examLocked,
  termLocked,
  onStartUnitExam,
}) => (
  <div className="pt-2">
    <Card
      padding="sm"
      className={`border transition-all duration-300 rounded-xl ${
        examDone
          ? 'border-[var(--success)]/35 bg-[var(--success)]/5'
          : !examLocked
            ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/35'
            : 'border-[var(--line)] bg-[var(--bg-alt)]/75'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-1 sm:p-2">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              examDone
                ? 'bg-[var(--success)]/15 text-[var(--success)]'
                : !examLocked
                  ? 'bg-[var(--accent)] text-white dark:text-[var(--bg)] shadow-sm'
                  : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]'
            }`}
          >
            {examDone ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : !examLocked ? (
              <Award className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <Badge variant={examDone ? 'success' : !examLocked ? 'accent' : 'muted'} size="sm">
                اختبار نهاية الوحدة {unit.unitNumber}
              </Badge>
              <span className="text-xs text-[var(--ink-muted)]">
                • {unit.examQuestions.length} أسئلة
              </span>
            </div>

            <h3 className="text-xs sm:text-sm font-bold text-[var(--ink)]">
              الاختبار التقييمي الشامل لجميع دروس الوحدة
            </h3>
          </div>
        </div>

        <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
          {examDone ? (
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => onStartUnitExam(unit)}
              className="sm:w-auto text-xs"
            >
              إعادة اختبار الوحدة
            </Button>
          ) : examLocked ? (
            <Button
              variant="ghost"
              size="sm"
              disabled
              fullWidth
              icon={<Lock className="w-3 h-3" />}
              className="sm:w-auto text-[var(--ink-muted)] text-xs"
            >
              {termLocked ? 'الترم الثاني مغلق حالياً' : 'أكمل جميع دروس الوحدة لفتح الاختبار'}
            </Button>
          ) : (
            <Button
              variant="accent"
              size="sm"
              fullWidth
              icon={<ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onStartUnitExam(unit)}
              className="sm:w-auto shadow-sm text-xs"
            >
              بدء اختبار الوحدة
            </Button>
          )}
        </div>
      </div>
    </Card>
  </div>
));
