import type { Metadata } from 'next';
import { AnimatedBackground } from '@/shared/ui/display/AnimatedBackground';
import { Navbar } from '@/shell/layouts/navbar/Navbar';
import { Footer } from '@/shell/layouts/Footer';

export const revalidate = 300;
import {
  HeroSection,
  StepsSection,
  TracksSection,
  BenefitsSection,
  PricingSection,
  FaqSection,
  FinalCtaSection,
} from '@/features/marketing';

export const metadata: Metadata = {
  title: 'CodyTeens — منصة المتفوق | الحاسب الآلي والبرمجة للثانوية العامة',
  description:
    'من الفهم إلى التفوق خطوة واحدة كل يوم. شرح معتمد لوزارة التربية والتعليم، تدريب عملي بكتابة الكود ومحاكاة حقيقية لامتحانات التابلت.',
  openGraph: {
    title: 'CodyTeens — منصة المتفوق',
    description: 'شرح مبسط، تطبيق عملي بالكود، واختبارات تفاعلية تقيس تقدمك بصدق.',
    type: 'website',
    locale: 'ar_EG',
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-transparent text-[var(--ink)] font-body flex flex-col relative">
      <AnimatedBackground />
      <div className="relative z-10 flex flex-col flex-1">
        <Navbar variant="marketing" />
        <main id="main-content" className="flex-1">
          <HeroSection />
          <StepsSection />
          <TracksSection />
          <BenefitsSection />
          <PricingSection />
          <FaqSection />
          <FinalCtaSection />
        </main>
        <Footer variant="marketing" />
      </div>
    </div>
  );
}
