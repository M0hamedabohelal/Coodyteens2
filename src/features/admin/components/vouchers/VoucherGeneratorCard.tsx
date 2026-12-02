'use client';

import React from 'react';
import { Download, Loader2, Plus, ShieldCheck, Ticket } from 'lucide-react';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { PricingItem } from '@/features/billing/data/pricingPlans';

interface VoucherGeneratorCardProps {
  count: string;
  onChangeCount: (v: string) => void;
  prefix: string;
  onChangePrefix: (v: string) => void;
  plan: 'term' | 'unit';
  onChangePlan: (v: 'term' | 'unit') => void;
  gradeId: 'all' | 'grade-1' | 'grade-2';
  onChangeGradeId: (v: 'all' | 'grade-1' | 'grade-2') => void;
  maxUses: string;
  onChangeMaxUses: (v: string) => void;
  gradeItems: PricingItem[];
  selectedUnits: string[];
  onToggleSelectedUnit: (id: string) => void;
  submitting: boolean;
  error: string | null;
  notice: string | null;
  recentCodes: string[];
  onSubmit: (e: React.FormEvent) => void;
  onCopy: (text: string) => void;
}

export const VoucherGeneratorCard: React.FC<VoucherGeneratorCardProps> = ({
  count,
  onChangeCount,
  prefix,
  onChangePrefix,
  plan,
  onChangePlan,
  gradeId,
  onChangeGradeId,
  maxUses,
  onChangeMaxUses,
  gradeItems,
  selectedUnits,
  onToggleSelectedUnit,
  submitting,
  error,
  notice,
  recentCodes,
  onSubmit,
  onCopy,
}) => (
  <Card padding="lg">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center">
          <Ticket className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[var(--ink)]">توليد دفعة أكواد شحن جديدة</h3>
          <p className="text-xs text-[var(--ink-muted)]">
            أكواد عشوائية آمنة بتشفير Node crypto لطباعتها أو تسليمها للطلاب
          </p>
        </div>
      </div>
      <a
        href="/api/admin/vouchers?format=csv"
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--bg-alt)] text-xs font-bold text-[var(--ink)] transition-colors"
      >
        <Download className="w-4 h-4" />
        تصدير CSV للطباعة
      </a>
    </div>

    <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <div>
        <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">
          عدد الأكواد (1–100)
        </label>
        <input
          type="number"
          min={1}
          max={100}
          value={count}
          onChange={(e) => onChangeCount(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-bold"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">البادئة</label>
        <input
          type="text"
          maxLength={8}
          value={prefix}
          onChange={(e) => onChangePrefix(e.target.value)}
          dir="ltr"
          className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-mono uppercase"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">الخطة</label>
        <select
          value={plan}
          onChange={(e) => onChangePlan(e.target.value === 'unit' ? 'unit' : 'term')}
          className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-bold"
        >
          <option value="term">ترم كامل</option>
          <option value="unit">وحدات محددة</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">الصف الدراسي</label>
        <select
          value={gradeId}
          onChange={(e) => onChangeGradeId(e.target.value as 'all' | 'grade-1' | 'grade-2')}
          className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-bold"
        >
          <option value="all">عام (أي صف)</option>
          <option value="grade-1">أولى ثانوي</option>
          <option value="grade-2">ثانية ثانوي</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">
          أقصى استخدامات للكود
        </label>
        <input
          type="number"
          min={1}
          max={10000}
          value={maxUses}
          onChange={(e) => onChangeMaxUses(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-bold"
          required
        />
      </div>

      {plan === 'unit' && (
        <div className="sm:col-span-2 lg:col-span-5 pt-1">
          <span className="block text-xs font-bold text-[var(--ink-muted)] mb-2">
            حدد الوحدات أو المسارات المقفولة على الكود (تركها فارغة يتيح للطالب اختيار وحدته عند
            الشحن):
          </span>
          <div className="flex flex-wrap gap-2">
            {gradeItems.map((item) => {
              const active = selectedUnits.includes(item.id);
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => onToggleSelectedUnit(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                      : 'bg-[var(--bg-alt)] text-[var(--ink)] border-[var(--line)]'
                  }`}
                >
                  {item.shortName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="sm:col-span-2 lg:col-span-5 flex items-center justify-end gap-2 pt-2">
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={submitting}
          icon={
            submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />
          }
        >
          توليد الأكواد الآن
        </Button>
      </div>
    </form>

    {error && (
      <div className="mt-4 p-3 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/25 text-[var(--danger)] text-xs font-bold">
        {error}
      </div>
    )}

    {notice && (
      <div className="mt-4 p-3.5 rounded-xl bg-success/10 dark:bg-success/15 border border-success/25 dark:border-success/30 text-success text-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            {notice}
          </span>
          {recentCodes.length > 0 && (
            <button
              type="button"
              onClick={() => onCopy(recentCodes.join('\n'))}
              className="px-2.5 py-1 rounded-lg bg-[var(--primary)] text-white font-bold text-xs hover:bg-[var(--primary-hover)] cursor-pointer"
            >
              نسخ الدفعة كلها
            </button>
          )}
        </div>
        {recentCodes.length > 0 && (
          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]" dir="ltr">
            {recentCodes.map((c) => (
              <span
                key={c}
                className="px-2 py-1 rounded bg-[var(--surface)] border border-success/30"
              >
                {c}
              </span>
            ))}
          </div>
        )}
      </div>
    )}
  </Card>
);
