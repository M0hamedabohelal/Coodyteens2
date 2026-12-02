'use client';

import React from 'react';
import { ArrowLeft, Check, Crown, Lock, Terminal } from 'lucide-react';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { CheckoutTriggerConfig } from './PricingGrade1Plans';
import { usePricing } from '@/features/billing/model/PricingContext';

interface PricingProgrammingSectionProps {
  ownsFullYear: boolean;
  ownedUnits: Set<string>;
  isReady: boolean;
  onOpenCheckout: (config: CheckoutTriggerConfig) => void;
}

export const PricingProgrammingSection: React.FC<PricingProgrammingSectionProps> = ({
  ownsFullYear,
  ownedUnits,
  isReady,
  onOpenCheckout,
}) => {
  // Admin-merged programming catalog from /api/pricing (E8): track and
  // bundle prices edited in the admin pricing editor show up here.
  const { programming: PROGRAMMING_PRICING } = usePricing();
  return (
  <div className="space-y-12 animate-fade-in">
    <div className="text-center max-w-2xl mx-auto space-y-2">
      <span className="text-xs font-bold text-accent px-3 py-1 rounded-full bg-accent-soft dark:bg-accent-soft border border-accent/25 dark:border-accent/30">
        تعليم لغات البرمجة والتطبيق العملي
      </span>
      <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
        مسارات لغات البرمجة العملية (مستقلة تماماً)
      </h2>
      <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
        تعلم البرمجة الحقيقية بكتابة الكود وتشغيله فورياً داخل المتصفح مع تصحيح ذكي ومشاريع تطبيقية —
        غير مرتبطة باشتراك المنهج الثانوي.
      </p>
    </div>

    <div className="max-w-4xl mx-auto p-8 rounded-hero bg-gradient-to-r from-[#07241B] via-[#0E3A2E] to-[#051A13] text-white shadow-xl relative overflow-hidden border-2 border-[var(--gold)]/40">
      <div className="absolute top-4 end-6 bg-amber-400 text-[#17211D] text-xs font-bold px-3.5 py-1 rounded-full shadow-md flex items-center gap-1.5">
        <Crown className="w-3.5 h-3.5" />
        <span>{PROGRAMMING_PRICING.bundlePlan.badge}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
        <div className="space-y-3 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-white/80 backdrop-blur-sm">
            <Terminal className="w-3.5 h-3.5" />
            وصول شامل لكافة لغات ومسارات البرمجة
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold font-heading leading-tight">
            {PROGRAMMING_PRICING.bundlePlan.name}
          </h3>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            {PROGRAMMING_PRICING.bundlePlan.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold">
              Python تفاعلي
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold">
              JavaScript ويب
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold">
              HTML5 وتطوير المواقع
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold">
              Scratch خوارزميات
            </span>
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-center sm:items-end space-y-4">
          <div className="text-center sm:text-end">
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold text-amber-300">
                {PROGRAMMING_PRICING.bundlePlan.price}
              </span>
              <span className="text-xs text-white/70">ج.م / اشتراك شامل</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-white/50 line-through">
                {PROGRAMMING_PRICING.bundlePlan.originalPrice} ج.م
              </span>
              <span className="text-xs font-bold text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/30">
                وفر {PROGRAMMING_PRICING.bundlePlan.discountPercentage}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={!isReady}
            onClick={() =>
              onOpenCheckout({
                initialPlan: 'bundle',
                customTitle: PROGRAMMING_PRICING.bundlePlan.name,
                customPrice: PROGRAMMING_PRICING.bundlePlan.price,
              })
            }
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-[#17211D] shadow-lg transition-transform hover:scale-105 cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-2"
          >
            <span>الاشتراك في الباقة الشاملة ({PROGRAMMING_PRICING.bundlePlan.price} ج.م)</span>
            <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
          </button>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto items-stretch">
      {PROGRAMMING_PRICING.tracks.map((track) => {
        const langData = mockProgrammingLanguages.find((l) => l.id === track.languageId);
        const hasReadyTopics = (langData?.topics.length ?? 0) > 0;
        const isOwned = ownsFullYear || ownedUnits.has(track.id);

        return (
          <div
            key={track.id}
            className={`p-6 rounded-media bg-[var(--surface)] border shadow-xs transition-all flex flex-col justify-between ${
              hasReadyTopics
                ? 'border-[var(--line)] hover:border-[var(--accent)] hover:shadow-soft'
                : 'border-dashed border-[var(--line)] opacity-80'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/20">
                  {track.badge}
                </span>
                {isOwned ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-[var(--success)]/12 text-[var(--success)]">
                    <Check className="w-3 h-3" />
                    مُفعّل
                  </span>
                ) : !hasReadyTopics ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-[var(--gold)]/10 text-[var(--gold-ink)]">
                    قريباً
                  </span>
                ) : null}
              </div>
              <h3 className="text-base font-extrabold text-[var(--ink)]">{track.shortName}</h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                {hasReadyTopics
                  ? track.description
                  : 'جاري تجهيز الدروس والتمارين التفاعلية لهذا المسار وسيتاح للاشتراك قريباً.'}
              </p>
              <div className="pt-2">
                <span className="text-2xl font-bold text-[var(--accent)]">{track.price}</span>
                <span className="text-xs text-[var(--ink-muted)] ms-1">ج.م / للمسار كاملاً</span>
              </div>
            </div>

            <div className="pt-5 mt-4 border-t border-[var(--line)]">
              {hasReadyTopics ? (
                <button
                  type="button"
                  disabled={!isReady}
                  onClick={() =>
                    onOpenCheckout({
                      initialPlan: 'unit',
                      initialUnitIds: [track.id],
                      customTitle: track.name,
                      customPrice: track.price,
                    })
                  }
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-[var(--bg-alt)] hover:bg-[var(--accent)] hover:text-white text-[var(--ink)] border border-[var(--line)] hover:border-transparent transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-1.5"
                >
                  <span>{isOwned ? 'مُفعّل بحسابك' : `الاشتراك بالمسار (${track.price} ج.م)`}</span>
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] cursor-not-allowed flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>قريباً — قيد التجهيز</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </div>
  );
};
