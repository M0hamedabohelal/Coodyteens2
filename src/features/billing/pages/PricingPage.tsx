'use client';

import { PricingHeroTabs } from '@/features/billing/components/pricing/PricingHeroTabs';
import { PricingGrade1Plans } from '@/features/billing/components/pricing/PricingGrade1Plans';
import { PricingGrade2Plans } from '@/features/billing/components/pricing/PricingGrade2Plans';
import { PricingProgrammingSection } from '@/features/billing/components/pricing/PricingProgrammingSection';
import { PricingComparisonFaq } from '@/features/billing/components/pricing/PricingComparisonFaq';

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/shell/layouts/navbar/Navbar';
import { Footer } from '@/shell/layouts/Footer';
import { usePricing } from '@/features/billing/model/PricingContext';
import { usePricingCheckout } from '@/features/billing/model/usePricingCheckout';
import { DEFAULT_ACCESS_CONTROL_POLICY } from '@/lib/accessControlPolicy';

const CheckoutModal = dynamic(
  () => import('@/features/billing/components/checkout/CheckoutModal').then((m) => m.CheckoutModal),
  { ssr: false },
);
import { mockGrades } from '@/features/curriculum/data/grades';
import { useAuth } from '@/features/auth';

const COMPARISON_ROWS = [
  { feature: 'محاور ونواتج التعلم المعتمدة لكل درس ووحدة', unit: true, term: true },
  { feature: 'تقييمات فورية بعد كل درس مع تفسير الإجابات', unit: true, term: true },
  { feature: 'متابعة نسبة الإنجاز والدرجات لكل وحدة دراسية', unit: true, term: true },
  { feature: 'امتحانات إلكترونية محاكية لشاشة التابلت المدرسي', unit: true, term: true },
  { feature: 'نماذج امتحانات الشهر ونصف ونهاية العام التراكمية', unit: false, term: true },
  { feature: 'تقارير الإنجاز الشاملة ومتابعة التقدم الدراسي', unit: false, term: true },
];

const FAQS = [
  {
    q: 'هل اشتراك المنهج الثانوي منفصل عن اشتراك تعليم لغات البرمجة؟',
    a: 'نعم، تم فصل اشتراكات منهج الثانوي (تكنولوجيا المعلومات والاتصالات الوزارية) تماماً عن مسارات تعليم لغات البرمجة (Python, JavaScript, HTML, Scratch). يمكن للطالب الاشتراك في المنهج الدراسي فقط، أو في لغات البرمجة فقط، أو الجمع بينهما بحرية تامة.',
  },
  {
    q: 'ما الفرق بين نظام الصف الأول والصف الثاني الثانوي؟',
    a: 'الصف الأول الثانوي مقسم إلى فصلين دراسيين (الترم الأول والترم الثاني) ولكل ترم وحداته وامتحاناته المستقلة، بينما الصف الثاني الثانوي يدرس مقرراً متكاملاً على مدار العام (على بعضه بالوحدات المباشرة فقط).',
  },
  {
    q: 'كيف يتم تفعيل حسابي بعد الدفع عبر فودافون كاش أو إنستاباي؟',
    a: 'بمجرد تحويل المبلغ إلى رقم المحفظة أو معرف إنستاباي وإرسال الإيصال عبر واتساب، يقوم المشرف بمراجعة التحويل وتفعيل الباقة على حسابك في أقرب وقت.',
  },
  {
    q: 'ما هو نظام الدفع بالوحدة؟ وهل تظل الوحدة مفتوحة معي؟',
    a: 'نظام الدفع بالوحدة يتيح لك فتح وحدة دراسية واحدة أو مسار برمجي محدد، وتظل مفتوحة بحسابك طوال العام مع كامل دروسها واختباراتها وتدريباتها.',
  },
  {
    q: 'هل المحاضرة التجريبية الأولى مجانية حقاً؟',
    a: 'نعم، الدرس الأول في المنهج متاح مجاناً 100% لجميع الطلاب لمعاينة الشرح وطريقة التدريب العملي قبل اتخاذ قرار الاشتراك.',
  },
];

export function PricingPage() {
  const router = useRouter();
  const { user, isReady } = useAuth();
  const {
    gradePricingFor,
    isTerm2Locked,
    accessPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
  } = usePricing();

  // Top Category Tab: Secondary Curriculum vs Programming Languages
  const [activeCategory, setActiveCategory] = useState<'secondary' | 'programming'>('secondary');

  // Secondary Curriculum Settings
  const [selectedGradeId, setSelectedGradeId] = useState<string>(user?.gradeId || 'grade-1');
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    const first = gradePricingFor(user?.gradeId || 'grade-1').individualItems[0];
    return first ? [first.id] : [];
  });

  // Checkout modal state lives in usePricingCheckout (open/config + auth guard).
  const { checkoutOpen, modalConfig, openCheckout, closeCheckout } = usePricingCheckout();

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Sync with user's registered grade if logged in
  useEffect(() => {
    if (user?.gradeId) {
      setSelectedGradeId(user.gradeId);
    }
  }, [user?.gradeId]);

  // Reset unit selection when secondary grade changes
  useEffect(() => {
    const first = gradePricingFor(selectedGradeId).individualItems[0];
    setSelectedIds(first ? [first.id] : []);
  }, [selectedGradeId, gradePricingFor]);

  const gradePricing = gradePricingFor(selectedGradeId);
  const isGrade1 = selectedGradeId === 'grade-1';

  const ownedUnits = new Set(user?.subscribedUnitIds || []);
  const ownsFullYear = user?.subscriptionType === 'term';
  const ownsTerm1 = ownsFullYear || (ownedUnits.has('g1-unit-1') && ownedUnits.has('g1-unit-2'));

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id],
    );
  };

  const effectiveIds = useMemo(() => {
    const unlockedItems = gradePricing.individualItems.filter(
      (i) => accessPolicy.units?.[i.id]?.mode !== 'locked',
    );
    const selectableSelectedIds = selectedIds.filter(
      (id) => accessPolicy.units?.[id]?.mode !== 'locked',
    );
    return selectableSelectedIds.length
      ? selectableSelectedIds
      : unlockedItems[0]
        ? [unlockedItems[0].id]
        : [];
  }, [gradePricing.individualItems, accessPolicy.units, selectedIds]);
  const pickedItems = gradePricing.individualItems.filter((i) => effectiveIds.includes(i.id));
  const selectedTotal = pickedItems.reduce((sum, i) => sum + i.price, 0);
  const countLabel =
    pickedItems.length === 1
      ? 'وحدة واحدة'
      : pickedItems.length === 2
        ? 'وحدتين'
        : `${pickedItems.length} وحدات`;

  return (
    <div className="min-h-screen bg-transparent text-[var(--ink)] font-body flex flex-col relative">
      <Navbar variant="marketing" />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <PricingHeroTabs
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            grades={mockGrades}
            selectedGradeId={selectedGradeId}
            onSelectGrade={setSelectedGradeId}
            isGrade1={isGrade1}
            isTerm2Locked={isTerm2Locked}
          />

          {/* ========================================================= */}
          {/* CATEGORY 1: SECONDARY CURRICULUM SUBSCRIPTIONS            */}
          {/* ========================================================= */}
          {activeCategory === 'secondary' && (
            <div className="space-y-12 animate-fade-in">
              <h2 className="sr-only">باقات المنهج الثانوي</h2>

              {isGrade1 ? (
                <PricingGrade1Plans
                  gradePricing={gradePricing}
                  isTerm2Locked={isTerm2Locked}
                  ownsTerm1={ownsTerm1}
                  ownsFullYear={ownsFullYear}
                  isReady={isReady}
                  onOpenCheckout={openCheckout}
                />
              ) : (
                <PricingGrade2Plans
                  gradePricing={gradePricing}
                  effectiveIds={effectiveIds}
                  selectedTotal={selectedTotal}
                  countLabel={countLabel}
                  ownsFullYear={ownsFullYear}
                  ownedUnits={ownedUnits}
                  accessPolicy={accessPolicy}
                  isReady={isReady}
                  onToggleItem={toggleItem}
                  onOpenCheckout={openCheckout}
                />
              )}

              {/* Secondary Curriculum Independent Notice */}
              <div className="max-w-3xl mx-auto p-4 rounded-xl bg-[var(--gold)]/5 border border-[var(--gold)]/25 text-[var(--gold-ink)] text-xs leading-relaxed text-center font-semibold">
                🔔 <strong>تأكيد هام:</strong> اشتراكات المنهج الثانوي مخصصة لدروس المناهج الدراسية
                الوزارية وكويزات الدروس ونماذج امتحانات التابلت المدرسية، ومفصولة تماماً عن مسارات
                تعليم لغات البرمجة دون أي إلزام أو تكاليف إضافية.
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* CATEGORY 2: INDEPENDENT PROGRAMMING LANGUAGES TRACKS       */}
          {/* ========================================================= */}
          {activeCategory === 'programming' && (
            <PricingProgrammingSection
              ownsFullYear={ownsFullYear}
              ownedUnits={ownedUnits}
              isReady={isReady}
              onOpenCheckout={openCheckout}
            />
          )}

          {/* ========================================================= */}
          {/* COMPARISON TABLE & FAQ                                    */}
          {/* ========================================================= */}
          <PricingComparisonFaq
            comparisonRows={COMPARISON_ROWS}
            faqs={FAQS}
            openFaq={openFaq}
            onToggleFaq={setOpenFaq}
          />
        </div>
      </main>

      <Footer variant="marketing" />

      {/* Checkout Modal (lazy-loaded on demand) */}
      {checkoutOpen && (
        <CheckoutModal
          isOpen={checkoutOpen}
          onClose={closeCheckout}
          initialPlan={modalConfig.initialPlan || 'term'}
          initialUnitIds={modalConfig.initialUnitIds || effectiveIds}
          gradeId={modalConfig.gradeId || selectedGradeId}
          customTitle={modalConfig.customTitle}
          customPrice={modalConfig.customPrice}
          onNavigate={(path) => router.push(path)}
        />
      )}
    </div>
  );
}
