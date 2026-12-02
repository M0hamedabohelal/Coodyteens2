'use client';

import React from 'react';
import { Check, Copy, Loader2, Power, RefreshCw, Search } from 'lucide-react';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import { VoucherItem } from '@/features/admin/model/useAdminVouchers';

const ITEM_NAMES: Record<string, string> = Object.fromEntries(
  Object.values(GRADE_PRICING).flatMap((g) => g.individualItems.map((i) => [i.id, i.shortName])),
);

interface VouchersRegistryTableProps {
  vouchers: VoucherItem[];
  loading: boolean;
  togglingCode: string | null;
  copiedCode: string | null;
  search: string;
  onChangeSearch: (v: string) => void;
  statusFilter: 'all' | 'active' | 'disabled' | 'exhausted';
  onChangeStatusFilter: (v: 'all' | 'active' | 'disabled' | 'exhausted') => void;
  onRefresh: () => void;
  onCopy: (text: string) => void;
  onToggleActive: (voucher: VoucherItem) => void;
}

export const VouchersRegistryTable: React.FC<VouchersRegistryTableProps> = ({
  vouchers,
  loading,
  togglingCode,
  copiedCode,
  search,
  onChangeSearch,
  statusFilter,
  onChangeStatusFilter,
  onRefresh,
  onCopy,
  onToggleActive,
}) => (
  <Card padding="lg">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
      <div className="relative flex-1 max-w-xs">
        <Search
          className="w-4 h-4 text-[var(--ink-muted)] absolute start-3 top-2.5"
          aria-hidden="true"
        />
        <input
          type="text"
          placeholder="بحث بالكود..."
          value={search}
          onChange={(e) => onChangeSearch(e.target.value)}
          className="w-full ps-9 pe-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-xs font-bold"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', 'الكل'],
            ['active', 'نشط'],
            ['disabled', 'معطّل'],
            ['exhausted', 'مكتمل الاستخدام'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => onChangeStatusFilter(val)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              statusFilter === val
                ? 'bg-[var(--primary)] text-white'
                : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {label}
          </button>
        ))}

        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={loading}
          icon={
            loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )
          }
        >
          تحديث
        </Button>
      </div>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-start text-xs border-collapse">
        <thead>
          <tr className="border-b border-[var(--line)] text-[var(--ink-muted)]">
            <th className="py-2.5 px-3 font-bold">الكود</th>
            <th className="py-2.5 px-3 font-bold">الخطة والصف</th>
            <th className="py-2.5 px-3 font-bold">الاستخدام</th>
            <th className="py-2.5 px-3 font-bold">الحالة</th>
            <th className="py-2.5 px-3 font-bold">إجراءات</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--line)]">
          {vouchers.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-[var(--ink-muted)] font-semibold">
                {loading ? 'جاري تحميل الأكواد...' : 'لا توجد أكواد مطابقة لعوامل التصفية الحالية.'}
              </td>
            </tr>
          ) : (
            vouchers.map((v) => {
              const exhausted = v.usedCount >= v.maxUses;
              return (
                <tr key={v.code} className="hover:bg-[var(--bg-alt)]/50">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[var(--ink)]" dir="ltr">
                        {v.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => onCopy(v.code)}
                        className="p-1 rounded hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] cursor-pointer"
                        title="نسخ الكود"
                      >
                        {copiedCode === v.code ? (
                          <Check className="w-3.5 h-3.5 text-success" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={v.plan === 'term' ? 'success' : 'purple'} size="sm">
                        {v.plan === 'term' ? 'ترم كامل' : 'وحدات'}
                      </Badge>
                      <span className="text-xs font-semibold text-[var(--ink-muted)]">
                        {v.gradeId === 'grade-1'
                          ? 'أولى ثانوي'
                          : v.gradeId === 'grade-2'
                            ? 'ثانية ثانوي'
                            : 'كل الصفوف'}
                      </span>
                      {v.unitIds.map((id) => (
                        <span
                          key={id}
                          className="px-2 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold"
                        >
                          {ITEM_NAMES[id] || id}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold">
                    {v.usedCount} / {v.maxUses}
                  </td>
                  <td className="py-3 px-3">
                    {!v.isActive ? (
                      <Badge variant="danger" size="sm">
                        معطّل
                      </Badge>
                    ) : exhausted ? (
                      <Badge variant="warning" size="sm">
                        مستنفَد
                      </Badge>
                    ) : (
                      <Badge variant="success" size="sm">
                        نشط
                      </Badge>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      disabled={togglingCode === v.code}
                      onClick={() => onToggleActive(v)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                        v.isActive
                          ? 'bg-[var(--danger)]/10 text-[var(--danger)] hover:bg-[var(--danger)]/20'
                          : 'bg-success/10 text-success hover:bg-success/15'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      {v.isActive ? 'تعطيل فوري' : 'تفعيل'}
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  </Card>
);
