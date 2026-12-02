'use client';

import Link from 'next/link';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { usePricing } from '@/features/billing/model/PricingContext';

export function PricingSection() {
  const { gradePricingFor } = usePricing();
  const grade1Pricing = gradePricingFor('grade-1');
  const grade2Pricing = gradePricingFor('grade-2');
  const termPlan = grade2Pricing.fullTermPlan;
  return (
    <section id="pricing" className="py-16 sm:py-24">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-[720px] mx-auto space-y-3">
          <span className="text-xs font-title font-semibold text-primary px-3.5 py-1 rounded-field bg-primary-soft">
            خطط الاشتراك
          </span>
          <h2 className="text-2xl sm:text-3xl font-title font-bold text-ink">
            استثمار بسيط في تفوق دراسي مضمون
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            اختر ما يناسبك: ادفع بالوحدة التي ترغب في مذاكرتها الآن، أو احصل على اشتراك المنهج كاملاً
            مع كامل المزايا.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-[880px] mx-auto">
          {/* Plan 1: Per Unit */}
          <div className="bg-surface rounded-card p-5 sm:p-8 border border-line shadow-nile-1 flex flex-col justify-between space-y-8 text-start">
            <div className="space-y-5">
              <div>
                <span className="text-xs font-title font-semibold text-ink-muted px-2.5 py-1 rounded-field bg-bg-alt">
                  مرونة اختيار
                </span>
                <h3 className="text-xl font-title font-bold text-ink mt-2">
                  اشتراك الوحدة الواحدة
                </h3>
              </div>

              <div className="pt-2 pb-1 border-y border-line">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-3xl font-title font-bold text-ink">
                    {grade2Pricing.perUnitPrice}
                  </span>
                  <span className="text-xs text-ink-muted font-title">
                    جنيه مصري / للوحدة (تانية ثانوي)
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-1">
                  وللصف الأول الثانوي: {grade1Pricing.perUnitPrice} ج.م للوحدة
                </p>
              </div>

              <ul className="space-y-3 text-xs text-ink-muted font-title">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>فتح كافة دروس ومحاور الوحدة المحددة</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>متابعة نسبة الإنجاز وتفسير فوري للإجابات</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>اختبار الدرس + امتحان الوحدة الشامل</span>
                </li>
              </ul>
            </div>

            <Link
              href="/pricing"
              prefetch={false}
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-btn bg-surface hover:bg-bg-alt text-ink font-title font-semibold text-sm border border-line transition-colors"
            >
              <span>اختر الوحدة المناسبة</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </Link>
          </div>

          {/* Plan 2: Full Term (Featured) */}
          <div className="relative bg-surface rounded-card p-5 sm:p-8 border-2 border-primary shadow-nile-2 flex flex-col justify-between space-y-8 text-start">
            <div className="absolute -top-3.5 start-8 px-3.5 py-1 rounded-field text-xs font-title font-semibold bg-primary text-surface shadow-sm flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>الخيار الأكثر توفيراً</span>
            </div>

            <div className="space-y-5 pt-1">
              <div>
                <span className="text-xs font-title font-semibold text-primary px-2.5 py-1 rounded-field bg-primary-soft">
                  شامل المنهج النظري والامتحانات
                </span>
                <h3 className="text-xl font-title font-bold text-ink mt-2">
                  باقة المنهج الدراسي كاملاً
                </h3>
              </div>

              <div className="pt-2 pb-1 border-y border-line">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-title font-bold text-primary">
                    {termPlan.price}
                  </span>
                  <span className="text-xs text-ink-muted font-title">
                    جنيه مصري / للباقة كاملة
                  </span>
                  <span className="text-xs text-ink-muted line-through ms-auto">
                    {termPlan.originalPrice} ج.م
                  </span>
                </div>
              </div>

              <ul className="space-y-3 text-xs text-ink font-title">
                <li className="flex items-center gap-2 font-medium">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>جميع وحدات المنهج النظري المعتمدة</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>تقييمات فورية لكل درس مع تصحيح وتفسير الإجابات</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>بنك امتحانات التابلت ونماذج الوزارة الاسترشادية</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>مراجعات ليلة الامتحان التراكمية وكويزات الدروس</span>
                </li>
              </ul>
            </div>

            <Link
              href="/pricing"
              prefetch={false}
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-btn bg-primary hover:bg-primary-hover text-surface font-title font-semibold text-sm transition-colors shadow-nile-1"
            >
              <span>اشترك في باقة المنهج كاملاً</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </Link>
          </div>
        </div>

        <div className="text-center pt-2">
          <Link
            href="/pricing"
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-xs font-title font-semibold text-primary hover:underline"
          >
            <span>مقارنة الباقات وطرق الدفع</span>
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PricingSection;
