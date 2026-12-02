'use client';

import React from 'react';
import { Tag } from 'lucide-react';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import type { GradePricing } from '@/features/billing/data/pricingPlans';

export interface DraftGrade {
  perUnitPrice: string;
  termPrice: string;
  term1Price: string;
  term2Price: string;
  itemPrices: Record<string, string>;
}

export interface TermPreview {
  itemsSum: number;
  discount: number;
  term: number;
}

interface GradePricingCardProps {
  gradeId: string;
  gradeLabel: string;
  gradePricing: GradePricing;
  draft: DraftGrade;
  preview: TermPreview | null;
  onFieldChange: (
    field: 'perUnitPrice' | 'termPrice' | 'term1Price' | 'term2Price',
    value: string,
  ) => void;
  onItemChange: (itemId: string, value: string) => void;
}

/**
 * One grade's pricing card (per-unit, full-term, semester plans, practical
 * items). Extracted from AdminPricingPage to keep that file under the
 * 300-line rule.
 */
export const GradePricingCard: React.FC<GradePricingCardProps> = ({
  gradeId,
  gradeLabel,
  gradePricing,
  draft,
  preview,
  onFieldChange,
  onItemChange,
}) => {
  const practicalItems = gradePricing.individualItems.filter(
    (i) => i.category !== 'theoretical',
  );
  const hasTerms = gradePricing.hasTerms;

  return (
    <Card
      key={gradeId}
      padding="lg"
      className="border border-[var(--line)] bg-[var(--surface)] space-y-5"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
        <h3 className="text-base font-bold text-ink dark:text-white">{gradeLabel}</h3>
        {preview && (
          <Badge variant="success" size="sm">
            {hasTerms ? 'العام كاملاً' : 'المنهج كاملاً'} ={' '}
            {Number.isFinite(preview.term) ? preview.term : '—'} ج.م (وفر {preview.discount}%)
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-ink dark:text-white mb-1.5">
            سعر الوحدة الدراسية (ج.م)
          </label>
          <input
            type="number"
            min={0}
            value={draft.perUnitPrice}
            onChange={(e) => onFieldChange('perUnitPrice', e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-[var(--line)] text-sm text-ink dark:text-white bg-[var(--surface)] font-mono"
            dir="ltr"
          />
          <p className="text-xs text-ink-muted mt-1">يُطبق على جميع الوحدات النظرية بالتساوي</p>
        </div>
        <div>
          <label className="block text-xs font-bold text-ink dark:text-white mb-1.5">
            {hasTerms ? 'سعر باقة العام كاملاً — الترمين (ج.م)' : 'سعر باقة المنهج كاملاً (ج.م)'}
          </label>
          <input
            type="number"
            min={0}
            value={draft.termPrice}
            onChange={(e) => onFieldChange('termPrice', e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-[var(--line)] text-sm text-ink dark:text-white bg-[var(--surface)] font-mono"
            dir="ltr"
          />
          <p className="text-xs text-ink-muted mt-1">
            القيمة قبل الخصم ({preview?.itemsSum ?? 0} ج.م) = مجموع الوحدات
          </p>
        </div>
      </div>

      {hasTerms && gradePricing.term1Plan && gradePricing.term2Plan && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-ink dark:text-white mb-1.5">
              سعر باقة الترم الأول (ج.م)
            </label>
            <input
              type="number"
              min={0}
              value={draft.term1Price}
              onChange={(e) => onFieldChange('term1Price', e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-[var(--line)] text-sm text-ink dark:text-white bg-[var(--surface)] font-mono"
              dir="ltr"
            />
            <p className="text-xs text-ink-muted mt-1">الوحدتان 1 و 2</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-ink dark:text-white mb-1.5">
              سعر باقة الترم الثاني (ج.م)
            </label>
            <input
              type="number"
              min={0}
              value={draft.term2Price}
              onChange={(e) => onFieldChange('term2Price', e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-[var(--line)] text-sm text-ink dark:text-white bg-[var(--surface)] font-mono"
              dir="ltr"
            />
            <p className="text-xs text-ink-muted mt-1">الوحدتان 3 و 4</p>
          </div>
        </div>
      )}

      {practicalItems.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-ink dark:text-white flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-accent" />
            المسارات العملية (لكل مسار سعر مستقل)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {practicalItems.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)]"
              >
                <span className="text-xs font-bold text-ink dark:text-white block mb-1.5">
                  {item.name}
                </span>
                <input
                  type="number"
                  min={0}
                  value={draft.itemPrices[item.id] ?? ''}
                  onChange={(e) => onItemChange(item.id, e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-line dark:border-[var(--line)] text-xs text-ink dark:text-white bg-[var(--surface)] font-mono"
                  dir="ltr"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
