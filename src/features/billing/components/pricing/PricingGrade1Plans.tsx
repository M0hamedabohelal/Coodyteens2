'use client';

import React from 'react';
import { ArrowLeft, Calendar, Check, Crown, Sparkles } from 'lucide-react';
import { PricingItem } from '@/features/billing/data/pricingPlans';
import { PricingGrade1Term2Card } from './PricingGrade1Term2Card';

export interface GradePricingView {
  term1Plan?: { name: string; price: number; originalPrice?: number };
  term2Plan?: { name: string; price: number; originalPrice?: number };
  fullTermPlan: {
    name: string;
    price: number;
    originalPrice?: number;
    badge?: string;
    discountPercentage?: string;
  };
  perUnitPrice: number;
  individualItems: PricingItem[];
}

export interface CheckoutTriggerConfig {
  initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
  initialUnitIds?: string[];
  gradeId?: string;
  customTitle?: string;
  customPrice?: number;
}

interface PricingGrade1PlansProps {
  gradePricing: GradePricingView;
  isTerm2Locked: boolean;
  ownsTerm1: boolean;
  ownsFullYear: boolean;
  isReady: boolean;
  onOpenCheckout: (config: CheckoutTriggerConfig) => void;
}

export const PricingGrade1Plans: React.FC<PricingGrade1PlansProps> = ({
  gradePricing,
  isTerm2Locked,
  ownsTerm1,
  ownsFullYear,
  isReady,
  onOpenCheckout,
}) => (
  <div className="space-y-12">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
      {/* Term 1 Plan */}
      <div className="p-7 rounded-card bg-[var(--surface)] border-2 border-[var(--primary)]/40 shadow-soft flex flex-col justify-between relative hover:border-[var(--primary)] transition-all">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[var(--primary-soft)] text-[var(--primary)]">
              <Calendar className="w-3.5 h-3.5" />
              الترم الأول
            </div>
            {ownsTerm1 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25">
                <Check className="w-3 h-3" />
                مُفعّل بحسابك
              </span>
            )}
          </div>
          <h3 className="text-xl font-extrabold font-heading text-[var(--ink)] mb-1">
            باقة الترم الأول (الوحدتان 1 و 2)
          </h3>
          <p className="text-xs text-[var(--ink-muted)] mb-5 leading-relaxed">
            محاور نظم التشغيل والخوارزميات، كويزات الدروس، وامتحان نصف العام التراكمي.
          </p>

          <div className="mb-6">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-[var(--primary)]">
                {gradePricing.term1Plan?.price ?? 110}
              </span>
              <span className="text-xs text-[var(--ink-muted)]">ج.م / للفصل الدراسي الأول</span>
            </div>
            <span className="text-xs text-[var(--ink-muted)] line-through">
              {gradePricing.term1Plan?.originalPrice ?? 130} ج.م
            </span>
          </div>

          <ul className="space-y-2.5 text-xs text-[var(--ink)] font-semibold mb-6">
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
              <span>الوحدة 1: نظم التشغيل والبرمجيات الحرة</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
              <span>الوحدة 2: التفكير الخوارزمي وخرائط التدفق</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
              <span>كويزات الدروس الفورية + اختبار تراكمي بعد كل وحدة</span>
            </li>
          </ul>
        </div>

        <button
          type="button"
          disabled={!isReady}
          onClick={() =>
            onOpenCheckout({
              initialPlan: 'term-1',
              gradeId: 'grade-1',
              customTitle: 'باقة الترم الأول — الصف الأول الثانوي',
              customPrice: gradePricing.term1Plan?.price ?? 110,
            })
          }
          className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-[var(--bg)] shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-1.5"
        >
          <span>الاشتراك في الترم الأول ({gradePricing.term1Plan?.price ?? 110} ج.م)</span>
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
        </button>
      </div>

      <PricingGrade1Term2Card
        gradePricing={gradePricing}
        isTerm2Locked={isTerm2Locked}
        isReady={isReady}
        onOpenCheckout={onOpenCheckout}
      />

      {/* Full Year Featured Plan */}
      <div className="p-7 rounded-card bg-[var(--surface)] border-2 border-accent shadow-lg ring-2 ring-accent/20 flex flex-col justify-between relative">
        <div className="absolute -top-3 end-6 bg-accent text-white text-xs font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1">
          <Crown className="w-3 h-3 text-amber-300" />
          <span>الأكثر توفيراً للعام كاملاً</span>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles className="w-3.5 h-3.5" />
              الترمين معاً
            </div>
            {ownsFullYear && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25">
                <Check className="w-3 h-3" />
                مُفعّل بحسابك
              </span>
            )}
          </div>
          <h3 className="text-xl font-extrabold font-heading text-[var(--ink)] mb-1">
            باقة العام كاملاً (أولى ثانوي)
          </h3>
          <p className="text-xs text-[var(--ink-muted)] mb-5 leading-relaxed">
            {isTerm2Locked
              ? 'تُفتح وحدات الترم الأول فوراً، وتُفتح وحدات واختبارات الترم الثاني تلقائياً عند بداية الفصل الدراسي الثاني.'
              : 'وصول كامل للترمين معاً (الوحدات 1، 2، 3، 4) وكافة الدروس وبنك الأسئلة والامتحانات التراكمية.'}
          </p>

          <div className="mb-6">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-accent">
                {gradePricing.fullTermPlan.price}
              </span>
              <span className="text-xs text-[var(--ink-muted)]">ج.م / للعام الدراسي كاملاً</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--ink-muted)] line-through">
                {gradePricing.fullTermPlan.originalPrice} ج.م
              </span>
              <span className="text-xs font-bold text-[var(--success)] bg-[var(--success)]/12 px-2 py-0.5 rounded-full">
                وفر {gradePricing.fullTermPlan.discountPercentage}
              </span>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs text-[var(--ink)] font-semibold mb-6">
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>كافة وحدات الصف الأول الأربع (ترم أول + ترم ثانٍ)</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>اختبار تراكمي بعد كل وحدة + محاكاة التابلت</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>أعلى توفير دون الحاجة للدفع في كل ترم</span>
            </li>
          </ul>
        </div>

        <button
          type="button"
          disabled={!isReady}
          onClick={() =>
            onOpenCheckout({
              initialPlan: 'term',
              gradeId: 'grade-1',
              customTitle: 'باقة العام كاملاً (الترمين) — الصف الأول الثانوي',
              customPrice: gradePricing.fullTermPlan.price,
            })
          }
          className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-accent hover:bg-accent/90 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-1.5"
        >
          <span>الاشتراك في العام كاملاً ({gradePricing.fullTermPlan.price} ج.م)</span>
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
        </button>
      </div>
    </div>

    {/* Per-Unit Card for Grade 1 */}
    <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
      <div className="space-y-1.5">
        <span className="text-xs font-bold text-[var(--primary)]">
          مرونة اختيار الوحدات المنفردة
        </span>
        <h3 className="text-base font-bold text-[var(--ink)]">
          تريد شراء وحدة معينة فقط من الصف الأول؟ ({gradePricing.perUnitPrice} ج.م للوحدة)
        </h3>
        <p className="text-xs text-[var(--ink-muted)]">
          {isTerm2Locked
            ? 'يمكنك تحديد أي وحدة من وحدات الترم الأول وتفعيلها بمفردها (وحدات الترم الثاني مغلقة حالياً).'
            : 'يمكنك تحديد أي وحدة من وحدات الترم الأول أو الثاني وتفعيلها بمفردها على حسابك.'}
        </p>
      </div>
      <button
        type="button"
        disabled={!isReady}
        onClick={() =>
          onOpenCheckout({
            initialPlan: 'unit',
            gradeId: 'grade-1',
            initialUnitIds: ['g1-unit-1'],
          })
        }
        className="shrink-0 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--surface)] hover:bg-[var(--bg-alt)] border border-[var(--line)] text-[var(--ink)] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
      >
        اختيار الوحدات المنفردة
      </button>
    </div>
  </div>
);
