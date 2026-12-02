'use client';

import React from 'react';
import { ArrowLeft, Calendar, Check, Lock } from 'lucide-react';
import { CheckoutTriggerConfig, GradePricingView } from './PricingGrade1Plans';

interface PricingGrade1Term2CardProps {
  gradePricing: GradePricingView;
  isTerm2Locked: boolean;
  isReady: boolean;
  onOpenCheckout: (config: CheckoutTriggerConfig) => void;
}

export const PricingGrade1Term2Card: React.FC<PricingGrade1Term2CardProps> = ({
  gradePricing,
  isTerm2Locked,
  isReady,
  onOpenCheckout,
}) => (
  <div
    className={`p-7 rounded-card bg-[var(--surface)] border-2 flex flex-col justify-between relative transition-all ${
      isTerm2Locked
        ? 'border-dashed border-[var(--line)] opacity-75'
        : 'border-primary/40 shadow-soft hover:border-primary'
    }`}
  >
    <div>
      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
            isTerm2Locked
              ? 'bg-[var(--bg-alt)] text-[var(--ink-muted)]'
              : 'bg-primary-soft text-primary'
          }`}
        >
          {isTerm2Locked ? <Lock className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
          الترم الثاني
        </div>
        {isTerm2Locked && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--gold)]/10 text-[var(--gold-ink)]">
            <Lock className="w-3 h-3" />
            مغلق حالياً
          </span>
        )}
      </div>
      <h3 className="text-xl font-extrabold font-heading text-[var(--ink)] mb-1">
        باقة الترم الثاني (الوحدتان 3 و 4)
      </h3>
      <p className="text-xs text-[var(--ink-muted)] mb-5 leading-relaxed">
        {isTerm2Locked
          ? 'محتوى واشتراك الترم الثاني مقفول بالكامل أثناء الفصل الدراسي الأول، وسيُفتح تلقائياً مع بداية الترم الثاني.'
          : 'شروحات تصميم صفحات الويب HTML والأمن الرقمي، كويزات الدروس، واختبار تراكمي بعد كل وحدة.'}
      </p>

      <div className="mb-6">
        <div className="flex items-baseline gap-2">
          <span
            className={`text-4xl font-bold ${isTerm2Locked ? 'text-[var(--ink-muted)]' : 'text-primary'}`}
          >
            {gradePricing.term2Plan?.price ?? 110}
          </span>
          <span className="text-xs text-[var(--ink-muted)]">ج.م / للفصل الدراسي الثاني</span>
        </div>
        <span className="text-xs text-[var(--ink-muted)] line-through">
          {gradePricing.term2Plan?.originalPrice ?? 130} ج.م
        </span>
      </div>

      <ul className="space-y-2.5 text-xs text-[var(--ink)] font-semibold mb-6">
        <li className="flex items-center gap-2">
          <Check
            className={`w-3.5 h-3.5 shrink-0 ${isTerm2Locked ? 'text-[var(--ink-muted)]' : 'text-primary'}`}
          />
          <span>الوحدة 3: تصميم صفحات الويب بلغة HTML</span>
        </li>
        <li className="flex items-center gap-2">
          <Check
            className={`w-3.5 h-3.5 shrink-0 ${isTerm2Locked ? 'text-[var(--ink-muted)]' : 'text-primary'}`}
          />
          <span>الوحدة 4: الأمن الرقمي والأخلاقيات والـ AI</span>
        </li>
        <li className="flex items-center gap-2">
          <Check
            className={`w-3.5 h-3.5 shrink-0 ${isTerm2Locked ? 'text-[var(--ink-muted)]' : 'text-primary'}`}
          />
          <span>كويزات الدروس الفورية + اختبار تراكمي بعد كل وحدة</span>
        </li>
      </ul>
    </div>

    {isTerm2Locked ? (
      <button
        type="button"
        disabled
        className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] cursor-not-allowed flex items-center justify-center gap-1.5"
      >
        <Lock className="w-3.5 h-3.5" />
        <span>مغلق حالياً (يفتح في الترم الثاني)</span>
      </button>
    ) : (
      <button
        type="button"
        disabled={!isReady}
        onClick={() =>
          onOpenCheckout({
            initialPlan: 'term-2',
            gradeId: 'grade-1',
            customTitle: 'باقة الترم الثاني — الصف الأول الثانوي',
            customPrice: gradePricing.term2Plan?.price ?? 110,
          })
        }
        className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-1.5"
      >
        <span>الاشتراك في الترم الثاني ({gradePricing.term2Plan?.price ?? 110} ج.م)</span>
        <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
      </button>
    )}
  </div>
);
