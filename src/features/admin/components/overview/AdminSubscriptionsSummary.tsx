import React from 'react';
import { BadgeCheck } from 'lucide-react';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { Card } from '@/shared/ui/layout/Card';
import { AdminTab } from '@/features/admin/components/AdminLayout';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';

export interface AdminStats {
  students: number;
  admins: number;
  termSubs: number;
  unitSubs: number;
  free: number;
  revenue: number;
  paidStudents: number;
  gradeSubs?: Record<
    string,
    { students: number; term: number; unit: number; free: number; revenue: number }
  >;
  itemBreakdown?: Record<string, Record<string, number>>;
  byGrade: Record<string, number>;
  voucherRedemptions: number;
}

export interface VoucherUsageEntry {
  usedCount: number;
  maxUses: number;
  plan: 'term' | 'unit';
}

interface AdminSubscriptionsSummaryProps {
  stats: AdminStats | null;
  voucherUsage: Record<string, VoucherUsageEntry>;
  selectedGrade: 'grade-1' | 'grade-2';
  onSelectGrade: (grade: 'grade-1' | 'grade-2') => void;
  onTabChange: (tab: AdminTab) => void;
}

export const AdminSubscriptionsSummary: React.FC<AdminSubscriptionsSummaryProps> = ({
  stats,
  voucherUsage,
  selectedGrade,
  onSelectGrade,
  onTabChange,
}) => {
  const gradeStats = stats?.gradeSubs?.[selectedGrade];

  return (
    <Card padding="lg" className="border border-line bg-[var(--surface)] space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <div className="flex items-center gap-2.5">
          <BadgeCheck className="w-5 h-5 text-success" />
          <h3 className="text-base font-bold text-ink">الاشتراكات وأكواد الشحن</h3>
        </div>
        <button
          onClick={() => onTabChange('pricing')}
          className="text-xs font-bold text-primary hover:underline"
        >
          تعديل أسعار الاشتراك
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[var(--bg-alt)] p-1 rounded-xl text-xs font-semibold">
          {Object.values(GRADE_PRICING).map((grade) => (
            <button
              key={grade.gradeId}
              onClick={() => onSelectGrade(grade.gradeId as 'grade-1' | 'grade-2')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                selectedGrade === grade.gradeId
                  ? 'bg-[var(--surface)] text-primary shadow-xs font-bold'
                  : 'text-ink-muted hover:text-ink dark:hover:text-white'
              }`}
            >
              {grade.gradeName}
            </button>
          ))}
        </div>

        {gradeStats && (
          <p className="text-xs font-bold text-ink-muted">
            إجمالي طلاب الصف: {gradeStats.students.toLocaleString('ar-EG')} — المدفوع:{' '}
            {(gradeStats.term + gradeStats.unit).toLocaleString('ar-EG')} (
            {gradeStats.students > 0
              ? Math.round(((gradeStats.term + gradeStats.unit) / gradeStats.students) * 100)
              : 0}
            %) — ترم كامل: {gradeStats.term.toLocaleString('ar-EG')} — وحدات/لغات:{' '}
            {gradeStats.unit.toLocaleString('ar-EG')} — إيرادات الصف:{' '}
            <span className="text-success">
              {gradeStats.revenue.toLocaleString('ar-EG')} ج.م
            </span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'طلاب الصف', value: gradeStats?.students ?? 0, tone: 'text-ink' },
          { label: 'اشتراك ترم كامل', value: gradeStats?.term ?? 0, tone: 'text-success' },
          {
            label: 'اشتراك وحدات/لغات محددة',
            value: gradeStats?.unit ?? 0,
            tone: 'text-primary',
          },
          { label: 'بدون اشتراك', value: gradeStats?.free ?? 0, tone: 'text-ink-muted' },
        ].map((item) => (
          <div
            key={item.label}
            className="p-3.5 rounded-xl bg-[var(--bg-alt)] border border-line text-center"
          >
            <span className={`text-2xl font-bold block ${item.tone}`}>{item.value}</span>
            <span className="text-xs font-bold text-ink-muted mt-1 block">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {stats?.itemBreakdown && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-ink-muted">
            مشتريات محددة — عدد الطلاب الذين اشتروا كل وحدة أو لغة برمجة (مشتركي الباقات الجزئية)
          </h4>
          <div className="p-3.5 rounded-xl border border-[var(--line)] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink dark:text-white">
                {GRADE_PRICING[selectedGrade]?.gradeName}
              </span>
              <span className="text-xs text-ink-muted">
                {stats.byGrade[selectedGrade] || 0} طلاب مسجلين في هذا الصف
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {GRADE_PRICING[selectedGrade]?.individualItems.map((item) => {
                const count = stats.itemBreakdown?.[selectedGrade]?.[item.id] ?? 0;
                const isTheoretical = item.category === 'theoretical';
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--bg-alt)] border border-[var(--line)]"
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          isTheoretical
                            ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                            : 'bg-accent/10 text-accent dark:text-accent'
                        }`}
                      >
                        {isTheoretical ? 'وحدة' : 'لغة'}
                      </span>
                      <span className="text-xs font-bold text-[var(--ink)] truncate">
                        {item.shortName}
                      </span>
                    </span>
                    <span
                      className={`text-sm font-bold shrink-0 ${count > 0 ? 'text-success' : 'text-ink-muted'}`}
                    >
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {Object.keys(voucherUsage).length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-ink-muted">
              استخدام أكواد الشحن (فعلي — محفوظ على الخادم — كل الصفوف:{' '}
              {stats?.voucherRedemptions ?? 0} عملية شحن)
            </h4>
            <Button variant="outline" size="sm" onClick={() => onTabChange('vouchers')}>
              إدارة وتوليد الأكواد
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {Object.entries(voucherUsage).map(([code, usage]) => (
              <div
                key={code}
                className="p-3 rounded-xl bg-[var(--bg-alt)] border border-line flex items-center justify-between text-xs"
              >
                <span className="font-mono font-bold text-ink" dir="ltr">
                  {code}
                </span>
                <div className="flex items-center gap-2.5 text-ink-muted">
                  <span>
                    {usage.usedCount} / {usage.maxUses} استخدام
                  </span>
                  <Badge variant={usage.plan === 'term' ? 'success' : 'purple'} size="sm">
                    {usage.plan === 'term' ? 'ترم' : 'وحدات'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[var(--bg-alt)] border border-line text-xs">
          <span className="font-semibold text-ink-muted">
            لم تُنشأ أكواد شحن بعد في قاعدة البيانات.
          </span>
          <Button variant="outline" size="sm" onClick={() => onTabChange('vouchers')}>
            إنشاء دفعة أكواد
          </Button>
        </div>
      )}
    </Card>
  );
};
