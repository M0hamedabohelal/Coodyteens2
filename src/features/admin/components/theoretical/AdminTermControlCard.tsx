import React from 'react';
import { Lock, Unlock } from 'lucide-react';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import type { AcademicSemesterId } from '@/lib/academicTermPolicy';

interface AdminTermControlCardProps {
  isTerm2Locked: boolean;
  activeSemester: AcademicSemesterId;
  termSaving: boolean;
  onSwitchSemester: (nextSemester: 'sem-1' | 'sem-2') => void;
}

/**
 * Grade-1 semester switch (Term 1 lock / Term 2 open), extracted from
 * AdminTheoreticalPage so that page stays within the 300-line cap.
 * Shown only when grade-1 is selected.
 */
export const AdminTermControlCard: React.FC<AdminTermControlCardProps> = ({
  isTerm2Locked,
  activeSemester,
  termSaving,
  onSwitchSemester,
}) => (
  <Card
    padding="md"
    className="border border-[var(--line)] bg-[var(--surface)]"
  >
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <Badge variant={isTerm2Locked ? 'warning' : 'success'} size="sm">
          {isTerm2Locked
            ? 'الوضع الحالي: الترم الأول (الترم الثاني مقفول)'
            : 'الوضع الحالي: الترم الثاني مفتوح'}
        </Badge>
        <p className="text-xs text-ink-muted">
          {isTerm2Locked
            ? 'جميع وحدات ودروس وامتحانات الترم الثاني والمسار العملي للترم الثاني مقفولة تلقائياً عن طلاب الصف الأول.'
            : 'جميع وحدات وامتحانات الترم الثاني متاحة حالياً للطلاب المشتركين.'}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Button
          variant={activeSemester === 'sem-1' ? 'primary' : 'outline'}
          size="sm"
          disabled={termSaving}
          icon={<Lock className="w-3.5 h-3.5" />}
          onClick={() => onSwitchSemester('sem-1')}
        >
          الترم الأول (قفل التاني)
        </Button>
        <Button
          variant={activeSemester === 'sem-2' ? 'primary' : 'outline'}
          size="sm"
          disabled={termSaving}
          icon={<Unlock className="w-3.5 h-3.5" />}
          onClick={() => onSwitchSemester('sem-2')}
        >
          الترم الثاني (فتح التاني)
        </Button>
      </div>
    </div>
  </Card>
);
