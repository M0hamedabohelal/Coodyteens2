import React, { useEffect, useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { AdminTab } from '@/features/admin/components/AdminLayout';
import { apiFetch } from '@/lib/client/api';
import { ArrowLeft, Banknote, BookOpen, Code2, FileCheck2, ShieldCheck, Users } from 'lucide-react';
import {
  AdminStats,
  AdminSubscriptionsSummary,
  VoucherUsageEntry,
} from '@/features/admin/components/overview/AdminSubscriptionsSummary';

export interface AdminOverviewPageProps {
  onTabChange: (tab: AdminTab) => void;
}

export const AdminOverviewPage: React.FC<AdminOverviewPageProps> = ({ onTabChange }) => {
  const { units, programmingLanguages, cumulativeExams } = useCurriculum();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [voucherUsage, setVoucherUsage] = useState<Record<string, VoucherUsageEntry>>({});
  const [selectedGrade, setSelectedGrade] = useState<'grade-1' | 'grade-2'>('grade-1');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch('/api/admin/data', {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setStats(data.stats ?? null);
        setVoucherUsage(data.voucherUsage ?? {});
      } catch {
        // keep skeleton values — the dashboard still renders curriculum data
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
  const totalTopics = programmingLanguages.reduce((acc, l) => acc + l.topics.length, 0);
  const totalStudents = stats?.students ?? 0;

  const kpis = [
    {
      label: 'إجمالي الوحدات النظرية',
      value: units.length,
      sub: `${totalLessons} درساً مسجلاً`,
      icon: <BookOpen className="w-6 h-6 text-primary" />,
      bg: 'bg-primary/10',
      action: () => onTabChange('theoretical'),
    },
    {
      label: 'الموضوعات البرمجية',
      value: totalTopics,
      sub: `${programmingLanguages.length} مسارات عملية عبر الصفين`,
      icon: <Code2 className="w-6 h-6 text-accent" />,
      bg: 'bg-accent-soft',
      action: () => onTabChange('practical'),
    },
    {
      label: 'الامتحانات التراكمية والشاملة',
      value: cumulativeExams.length + units.length,
      sub: 'امتحانات تراكمية ووحدات',
      icon: <FileCheck2 className="w-6 h-6 text-primary" />,
      bg: 'bg-primary-soft',
      action: () => onTabChange('exams'),
    },
    {
      label: 'الطلاب المسجلين فعلياً',
      value: totalStudents.toLocaleString('ar-EG'),
      sub: stats
        ? `${stats.paidStudents.toLocaleString('ar-EG')} طالب مدفوع من أصل ${totalStudents.toLocaleString('ar-EG')}`
        : 'جاري تحميل بيانات التسجيل...',
      icon: <Users className="w-6 h-6 text-success" />,
      bg: 'bg-success/10',
      action: () => onTabChange('students'),
    },
    {
      label: 'إجمالي الإيرادات',
      value: `${(stats?.revenue ?? 0).toLocaleString('ar-EG')} ج.م`,
      sub: stats
        ? `اشتراكات مفعلة: ${stats.termSubs.toLocaleString('ar-EG')} ترم كامل • ${stats.unitSubs.toLocaleString('ar-EG')} وحدات/لغات`
        : 'جاري حساب الإيرادات...',
      icon: <Banknote className="w-6 h-6 text-gold" />,
      bg: 'bg-[var(--gold)]/10',
      action: () => onTabChange('pricing'),
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-8 rounded-xl bg-[var(--surface)] border border-line shadow-soft">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">
            لوحة التحكم الإدارية
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
            نظرة عامة على النظام والمناهج
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="primary"
            size="sm"
            icon={<ShieldCheck className="w-4 h-4" />}
            onClick={() => onTabChange('access')}
          >
            التحكم في القفل والفتح
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Users className="w-4 h-4" />}
            onClick={() => onTabChange('students')}
          >
            تفعيل اشتراكات الطلاب
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => (
          <Card
            key={idx}
            padding="md"
            hoverable
            onClick={kpi.action}
            className="cursor-pointer border border-line bg-[var(--surface)] transition-all space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center`}>
                {kpi.icon}
              </div>
              <span className="text-xs font-bold text-primary flex items-center gap-0.5">
                <span>إدارة</span>
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
              </span>
            </div>

            <div>
              <span className="text-2xl font-bold text-ink block">{kpi.value}</span>
              <h4 className="text-xs font-bold text-ink-muted mt-0.5">{kpi.label}</h4>
              <p className="text-xs text-ink-muted mt-1">{kpi.sub}</p>
            </div>
          </Card>
        ))}
      </div>

      <AdminSubscriptionsSummary
        stats={stats}
        voucherUsage={voucherUsage}
        selectedGrade={selectedGrade}
        onSelectGrade={setSelectedGrade}
        onTabChange={onTabChange}
      />
    </div>
  );
};
