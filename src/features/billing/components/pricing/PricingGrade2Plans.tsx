'use client';

import React from 'react';
import { ArrowLeft, Check, Crown } from 'lucide-react';
import { AccessControlPolicy } from '@/lib/accessControlPolicy';
import { CheckoutTriggerConfig, GradePricingView } from './PricingGrade1Plans';

interface PricingGrade2PlansProps {
  gradePricing: GradePricingView;
  effectiveIds: string[];
  selectedTotal: number;
  countLabel: string;
  ownsFullYear: boolean;
  ownedUnits: Set<string>;
  accessPolicy: AccessControlPolicy;
  isReady: boolean;
  onToggleItem: (id: string) => void;
  onOpenCheckout: (config: CheckoutTriggerConfig) => void;
}

export const PricingGrade2Plans: React.FC<PricingGrade2PlansProps> = ({
  gradePricing,
  effectiveIds,
  selectedTotal,
  countLabel,
  ownsFullYear,
  ownedUnits,
  accessPolicy,
  isReady,
  onToggleItem,
  onOpenCheckout,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
    {/* Full Continuous Course Plan */}
    <div className="p-8 rounded-card bg-[var(--surface)] border-2 border-[var(--primary)] ring-2 ring-[var(--primary)]/20 shadow-lg flex flex-col justify-between relative">
      <div className="absolute -top-3.5 end-8 bg-gradient-to-l from-[var(--danger)] to-orange-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
        <Crown className="w-3.5 h-3.5 text-[var(--gold-ink)]" />
        <span>{gradePricing.fullTermPlan.badge}</span>
      </div>

      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)] mb-3">
          مقرر العام كاملاً بالوحدات
        </div>
        <h3 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
          باقة منهج الصف الثاني كاملاً
        </h3>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">
          وصول شامل وغير محدود لكافة وحدات الصف الثاني الثانوي الأربع (نظم المعلومات، الخوارزميات،
          قواعد البيانات، والشبكات والـ AI) وبنك الأسئلة والامتحانات التراكمية.
        </p>

        <div className="mb-6">
          <div className="flex items-baseline gap-2.5 flex-wrap mb-1">
            <span className="text-5xl font-extrabold font-heading text-[var(--primary)]">
              {gradePricing.fullTermPlan.price}
            </span>
            <span className="text-sm text-[var(--ink-muted)]">ج.م / للمقرر كاملاً</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--danger)] text-white text-xs font-bold shadow-xs">
              وفر 20%
            </span>
          </div>
          <span className="text-sm text-[var(--ink-muted)] line-through">
            {gradePricing.fullTermPlan.originalPrice} ج.م
          </span>
        </div>

        <ul className="space-y-3 mb-8 text-xs sm:text-sm">
          <li className="flex items-center gap-2.5 text-[var(--ink)] font-semibold">
            <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
            <span>فتح كافة وحدات ودروس الصف الثاني الثانوي الأربع</span>
          </li>
          <li className="flex items-center gap-2.5 text-[var(--ink)]">
            <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
            <span>تغطية شاملة لنواتج التعلم وبنك أسئلة بتصحيح فوري</span>
          </li>
          <li className="flex items-center gap-2.5 text-[var(--ink)]">
            <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
            <span>كافة الامتحانات التراكمية ونماذج التابلت الوزارية</span>
          </li>
        </ul>
      </div>

      <button
        type="button"
        disabled={!isReady}
        onClick={() =>
          onOpenCheckout({
            initialPlan: 'term',
            gradeId: 'grade-2',
            customTitle: 'باقة منهج الصف الثاني الثانوي كاملاً',
            customPrice: gradePricing.fullTermPlan.price,
          })
        }
        className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-[var(--bg)] shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-2"
      >
        <span>الاشتراك في منهج الصف الثاني كاملاً ({gradePricing.fullTermPlan.price} ج.م)</span>
        <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
      </button>
    </div>

    {/* Single Unit Selector for Grade 2 */}
    <div className="p-8 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col justify-between">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-alt)] text-[var(--ink-muted)] mb-3">
          مرونة الدفع بالوحدة
        </div>
        <h3 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
          الاشتراك بالوحدة المنفردة
        </h3>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">
          اختر أي وحدة دراسية محددة ترغب في دراستها ومراجعتها بـ {gradePricing.perUnitPrice} ج.م فقط
          للوحدة.
        </p>

        <div className="space-y-2 mb-6">
          <span className="text-xs font-bold text-[var(--ink-muted)] block">
            اختر وحدة أو أكثر:
          </span>
          {gradePricing.individualItems.map((item) => {
            const isSelected = effectiveIds.includes(item.id);
            const isOwned = ownsFullYear || ownedUnits.has(item.id);
            const unitOverride = accessPolicy.units?.[item.id];
            const adminLocked = unitOverride?.mode === 'locked';
            const freePreview = unitOverride?.mode === 'free_preview';
            return (
              <button
                key={item.id}
                type="button"
                disabled={adminLocked}
                onClick={() => {
                  if (!adminLocked) onToggleItem(item.id);
                }}
                className={`w-full flex items-center justify-between gap-2 p-3 rounded-xl border text-start transition-all ${
                  adminLocked
                    ? 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/50 opacity-65 cursor-not-allowed'
                    : isSelected
                      ? 'border-[var(--primary)] bg-[var(--surface)] ring-1 ring-[var(--primary)]/20 cursor-pointer'
                      : 'border-[var(--line)] bg-[var(--bg-alt)] hover:border-[var(--primary)]/40 cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-4 h-4 rounded-md border-2 shrink-0 flex items-center justify-center ${isSelected && !adminLocked ? 'bg-[var(--primary)] border-[var(--primary)]' : 'border-[var(--line)]'}`}
                  >
                    {isSelected && !adminLocked && (
                      <Check className="w-3 h-3 text-white" strokeWidth={3.5} />
                    )}
                  </span>
                  <span className="text-xs font-bold text-[var(--ink)] truncate">
                    {item.shortName}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {adminLocked ? (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--gold)]/10 text-[var(--gold-ink)]">
                      مغلقة من الإدارة
                    </span>
                  ) : (
                    <>
                      {freePreview && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--success)]/12 text-[var(--success)]">
                          متاحة مجاناً
                        </span>
                      )}
                      {isOwned && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--success)]/12 text-[var(--success)]">
                          مُفعّلة
                        </span>
                      )}
                      <span className="text-xs font-bold text-[var(--primary)]">
                        {item.price} ج.م
                      </span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        disabled={!isReady}
        onClick={() =>
          onOpenCheckout({
            initialPlan: 'unit',
            gradeId: 'grade-2',
            initialUnitIds: effectiveIds,
            customPrice: selectedTotal,
            customTitle: `${countLabel} — الصف الثاني الثانوي`,
          })
        }
        className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-[var(--bg-alt)] hover:bg-[var(--line)] border border-[var(--line)] text-[var(--ink)] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-2"
      >
        <span>
          تفعيل {countLabel} ({selectedTotal} ج.م)
        </span>
        <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
      </button>
    </div>
  </div>
);
