'use client';

import React from 'react';
import { Check, Crown, Layers, Lock } from 'lucide-react';
import {
  PricingItem,
  PROGRAMMING_PRICING,
  PROGRAMMING_PRICING_ITEMS,
} from '@/features/billing/data/pricingPlans';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { AcademicSemesterId } from '@/lib/academicTermPolicy';
import {
  AccessControlPolicy,
  getTrackAccessOverride,
  getUnitAccessOverride,
  isUnitEffectiveTermLocked,
} from '@/lib/accessControlPolicy';

interface GradePricingSummary {
  hasTerms?: boolean;
  perUnitPrice: number;
  fullTermPlan: { discountPercentage?: string };
  individualItems: PricingItem[];
}

interface PlanSelectorProps {
  selectedPlan: 'unit' | 'term';
  onSelectPlan: (plan: 'unit' | 'term') => void;
  initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
  gradePricing: GradePricingSummary;
  planInfoPrice: number;
  selectedItems: PricingItem[];
  unitTotal: number;
  selectedUnits: string[];
  onToggleUnit: (id: string) => void;
  activeGradeId: string;
  activeSemester: AcademicSemesterId;
  accessPolicy: AccessControlPolicy;
  /** Admin-merged programming catalog (E8); defaults to bundled prices. */
  programmingItems?: PricingItem[];
  programmingTracks?: Array<{ id: string; languageId: string }>;
}

export const PlanSelector: React.FC<PlanSelectorProps> = ({
  selectedPlan,
  onSelectPlan,
  initialPlan,
  gradePricing,
  planInfoPrice,
  selectedItems,
  unitTotal,
  selectedUnits,
  onToggleUnit,
  activeGradeId,
  activeSemester,
  accessPolicy,
  programmingItems = PROGRAMMING_PRICING_ITEMS,
  programmingTracks = PROGRAMMING_PRICING.tracks,
}) => (
  <>
    <div className="space-y-2">
      <label className="block text-xs font-bold text-[var(--ink-muted)]">الخطة المختارة:</label>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onSelectPlan('term')}
          className={`relative p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between ${
            selectedPlan === 'term'
              ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50 text-[var(--ink)] ring-2 ring-[var(--primary)]/20'
              : 'border-[var(--line)] hover:border-[var(--primary)]/40 bg-[var(--surface)] text-[var(--ink-muted)]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-xs font-bold flex items-center gap-1">
              <Crown className="w-3.5 h-3.5 text-[var(--primary)]" />
              {!gradePricing.hasTerms
                ? 'باقة المنهج كاملاً'
                : initialPlan === 'term-1'
                  ? 'باقة الترم الأول'
                  : initialPlan === 'bundle'
                    ? 'الباقة البرمجية الشاملة'
                    : 'باقة العام كاملاً'}
            </span>
            <span className="px-1.5 py-0.5 rounded text-xs font-bold bg-[var(--primary)] text-white">
              {gradePricing.fullTermPlan.discountPercentage
                ? `وفر ${gradePricing.fullTermPlan.discountPercentage}`
                : 'الأوفر'}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-[var(--primary)]">{planInfoPrice}</span>
            <span className="text-xs font-bold text-[var(--ink-muted)]">
              {!gradePricing.hasTerms
                ? 'ج.م / المنهج كاملاً'
                : initialPlan === 'term-1'
                  ? 'ج.م / الترم الأول'
                  : initialPlan === 'bundle'
                    ? 'ج.م / اشتراك شامل'
                    : 'ج.م / العام كاملاً'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectPlan('unit')}
          className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between ${
            selectedPlan === 'unit'
              ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50 text-[var(--ink)] ring-2 ring-[var(--primary)]/20'
              : 'border-[var(--line)] hover:border-[var(--primary)]/40 bg-[var(--surface)] text-[var(--ink-muted)]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-xs font-bold flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              بالوحدة / المسار
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-[var(--ink)]">
              {selectedItems.length > 1 ? unitTotal : selectedItems[0]?.price}
            </span>
            <span className="text-xs font-bold text-[var(--ink-muted)]">
              ج.م (
              {selectedItems.length > 1
                ? `${selectedItems.length} عناصر مختارة`
                : selectedItems[0]?.shortName.split(':')[0]}
              )
            </span>
          </div>
        </button>
      </div>
    </div>

    {selectedPlan === 'unit' && (
      <div className="p-3.5 rounded-xl bg-[var(--bg-alt)]/60 border border-[var(--line)] space-y-2.5 animate-fade-in">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-[var(--ink)]">
            اختر ما تريد تفعيله — يمكنك تحديد أكثر من عنصر:
          </label>
          <span className="px-2 py-0.5 rounded text-xs font-bold bg-[var(--primary)] text-white">
            {unitTotal} ج.م
          </span>
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto pe-1">
          <p className="text-xs font-bold text-[var(--ink-muted)] pt-1">
            الوحدات الدراسية — {gradePricing.perUnitPrice} ج.م للوحدة:
          </p>
          {gradePricing.individualItems
            .filter((u) => u.category === 'theoretical')
            .map((u) => {
              const adminLocked = getUnitAccessOverride(accessPolicy, u.id).mode === 'locked';
              const freePreview = getUnitAccessOverride(accessPolicy, u.id).mode === 'free_preview';
              const termLocked = isUnitEffectiveTermLocked(
                { id: u.id, gradeId: activeGradeId, semesterId: u.semesterId },
                activeSemester,
                accessPolicy,
              );
              const disabled = adminLocked || termLocked;
              const checked = !disabled && selectedUnits.includes(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (!disabled) onToggleUnit(u.id);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-start transition-all ${
                    disabled
                      ? 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/40 opacity-65 cursor-not-allowed'
                      : checked
                        ? 'border-[var(--primary)] bg-[var(--surface)] ring-1 ring-[var(--primary)]/20 cursor-pointer'
                        : 'border-[var(--line)] bg-transparent hover:border-[var(--primary)]/40 cursor-pointer'
                  }`}
                >
                  {disabled ? (
                    <Lock className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                  ) : (
                    <span
                      className={`w-4 h-4 rounded-md border-2 shrink-0 flex items-center justify-center transition-colors ${checked ? 'bg-[var(--primary)] border-[var(--primary)]' : 'border-[var(--line)] bg-transparent'}`}
                    >
                      {checked && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                    </span>
                  )}
                  <span className="text-xs text-[var(--ink)] truncate flex-1">{u.shortName}</span>
                  {adminLocked ? (
                    <span className="text-xs font-bold text-[var(--gold-ink)] shrink-0">
                      مغلق من الإدارة
                    </span>
                  ) : termLocked ? (
                    <span className="text-xs font-bold text-[var(--gold-ink)] shrink-0">
                      مغلق — الترم الثاني
                    </span>
                  ) : freePreview ? (
                    <span className="text-xs font-bold text-success shrink-0">
                      مفتوح مجاناً
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[var(--primary)] shrink-0">
                      {u.price} ج.م
                    </span>
                  )}
                </button>
              );
            })}

          <p className="text-xs font-bold text-[var(--ink-muted)] pt-2">
            مسارات لغات البرمجة (مستقلة):
          </p>
          {programmingItems.map((u) => {
            const trackMeta = programmingTracks.find((t) => t.id === u.id);
            const langData = trackMeta
              ? mockProgrammingLanguages.find((l) => l.id === trackMeta.languageId)
              : undefined;
            const trackReady = (langData?.topics.length ?? 0) > 0;
            const adminLocked = trackMeta
              ? getTrackAccessOverride(accessPolicy, trackMeta.languageId).mode === 'locked'
              : false;
            const freePreview = trackMeta
              ? getTrackAccessOverride(accessPolicy, trackMeta.languageId).mode === 'free_preview'
              : false;
            const disabled = !trackReady || adminLocked;
            const checked = !disabled && selectedUnits.includes(u.id);
            return (
              <button
                key={u.id}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (!disabled) onToggleUnit(u.id);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-start transition-all ${
                  disabled
                    ? 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/40 opacity-65 cursor-not-allowed'
                    : checked
                      ? 'border-[var(--primary)] bg-[var(--surface)] ring-1 ring-[var(--primary)]/20 cursor-pointer'
                      : 'border-[var(--line)] bg-transparent hover:border-[var(--primary)]/40 cursor-pointer'
                }`}
              >
                {disabled ? (
                  <Lock className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                ) : (
                  <span
                    className={`w-4 h-4 rounded-md border-2 shrink-0 flex items-center justify-center transition-colors ${checked ? 'bg-[var(--primary)] border-[var(--primary)]' : 'border-[var(--line)] bg-transparent'}`}
                  >
                    {checked && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                  </span>
                )}
                <span className="text-xs text-[var(--ink)] truncate flex-1">{u.shortName}</span>
                {adminLocked ? (
                  <span className="text-xs font-bold text-[var(--gold-ink)] shrink-0">
                    مغلق من الإدارة
                  </span>
                ) : !trackReady ? (
                  <span className="text-xs font-bold text-[var(--gold-ink)] shrink-0">قريباً</span>
                ) : freePreview ? (
                  <span className="text-xs font-bold text-success shrink-0">
                    مفتوح مجاناً
                  </span>
                ) : (
                  <span className="text-xs font-bold text-[var(--primary)] shrink-0">
                    {u.price} ج.م
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--ink-muted)] leading-relaxed ps-1">
          {selectedItems.length === 1
            ? selectedItems[0].description
            : `تم اختيار ${selectedItems.length} عناصر بإجمالي ${unitTotal} ج.م — سيتم تفعيلها جميعاً بعد تأكيد الدفع.`}
        </p>
      </div>
    )}
  </>
);
