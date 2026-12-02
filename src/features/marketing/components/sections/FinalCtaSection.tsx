import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function FinalCtaSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-card bg-gradient-to-br from-[#07241B] via-[#0E3A2E] to-[#051A13] text-surface p-8 sm:p-14 text-center space-y-6 shadow-nile-2 overflow-hidden">
          {/* Gold glow + circular decoration */}
          <div className="absolute -top-24 start-1/4 w-80 h-80 rounded-full bg-[var(--gold)]/20 blur-3xl pointer-events-none" />
          <div className="absolute top-1/4 -start-20 w-80 h-80 rounded-full border border-white/10 pointer-events-none" />
          <div className="absolute top-1/4 -start-10 w-60 h-60 rounded-full border border-[var(--gold)]/15 pointer-events-none" />
          <div className="absolute bottom-10 end-10 w-96 h-96 rounded-full border border-white/10 pointer-events-none" />

          <div className="relative z-10 max-w-[640px] mx-auto space-y-3">
            <h2 className="text-2xl sm:text-4xl font-title font-bold text-surface tracking-tight">
              ابدأ خطوتك الأولى نحو التفوّق الآن
            </h2>
            <p className="text-sm sm:text-base text-surface/85 leading-relaxed font-body">
              انضم لطلاب المرحلة الثانوية وابدأ دراسة أول درس تفاعلي ومحاكاة امتحان التابلت مجاناً
              وبكل ثقة.
            </p>
          </div>

          <div className="relative z-10 pt-2">
            <Link
              href="/dashboard"
              prefetch={false}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-btn bg-surface hover:bg-bg text-primary font-title font-bold text-sm sm:text-base shadow-nile-1 hover:shadow-nile-2 transition-all cursor-pointer"
            >
              <span>ابدأ التعلم الآن مجاناً</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCtaSection;
