import { Smartphone, ShieldCheck, Zap, TrendingUp, Clock, CheckCircle2, Play } from 'lucide-react';

export function BenefitsSection() {
  return (
    <section className="py-16 sm:py-20 border-t border-line/60 bg-bg-alt/30">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-[720px] mx-auto space-y-3">
          <span className="text-xs font-title font-semibold text-primary px-3.5 py-1 rounded-field bg-primary-soft">
            المزايا الأساسية
          </span>
          <h2 className="text-2xl sm:text-3xl font-title font-bold text-ink">
            مصممة خصيصاً لاحتياجات طالب الثانوي
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Wide card: tablet exam mockup */}
          <div className="bg-surface rounded-card p-6 border border-line shadow-nile-1 text-start sm:col-span-2">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-field bg-bg-alt text-primary flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-title font-bold text-ink">
                  محاكاة كاملة للتابلت المدرسي
                </h3>
                <p className="text-xs text-ink-muted leading-[1.8] mt-0.5">
                  واجهة امتحان مطابقة لنظام التابلت الوزاري.
                </p>
              </div>
            </div>

            {/* Small visual mockup of the tablet exam interface (pure CSS/HTML) */}
            <div className="mt-5 rounded-2xl border border-line bg-bg-alt/60 p-3 sm:p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-danger/70" />
                  <span className="w-2 h-2 rounded-full bg-gold/70" />
                  <span className="w-2 h-2 rounded-full bg-success/70" />
                  <span className="text-[11px] font-bold text-ink ms-1">امتحان الوحدة الأولى</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface border border-line text-[11px] font-bold text-ink shrink-0">
                  <Clock className="w-3 h-3 text-accent" />
                  25:00
                </span>
              </div>

              <p className="text-xs font-bold text-ink">ما ناتج تنفيذ الكود التالي؟</p>
              <div
                dir="ltr"
                className="rounded-lg bg-[#0B1411] px-3 py-2 font-mono text-[11px] text-white/85 text-left"
              >
                <span className="text-[#5BB9A0]">print</span>(
                <span className="text-[#E5AF4A]">2 + 3</span>)
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <span className="px-3 py-2 rounded-lg border border-line bg-surface text-ink text-center">
                  4
                </span>
                <span className="px-3 py-2 rounded-lg border border-primary bg-primary-soft text-primary text-center flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  5
                </span>
                <span className="px-3 py-2 rounded-lg border border-line bg-surface text-ink text-center">
                  6
                </span>
                <span className="px-3 py-2 rounded-lg border border-line bg-surface text-ink text-center">
                  23
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-ink-muted">
                <span>السؤال 3 من 10</span>
                <div className="w-24 h-1.5 rounded-full bg-line overflow-hidden">
                  <div className="h-full w-[30%] bg-primary rounded-full" />
                </div>
              </div>
            </div>
          </div>

          {/* Tall card: dark code window */}
          <div className="bg-surface rounded-card p-6 border border-line shadow-nile-1 text-start lg:row-span-2 flex flex-col">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-field bg-bg-alt text-primary flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-title font-bold text-ink">
                  محرر خفيف يعمل بدون إنترنت سريع
                </h3>
                <p className="text-xs text-ink-muted leading-[1.8] mt-0.5">
                  شغّل أكواد Python مباشرة في المتصفح.
                </p>
              </div>
            </div>

            {/* Small dark code window (pure CSS/HTML) */}
            <div className="mt-5 rounded-2xl bg-[#0B1411] border border-white/10 overflow-hidden flex-1 flex flex-col">
              <div className="flex items-center gap-1.5 px-3 py-2.5 border-b border-white/10">
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5AF4A]/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#5BB9A0]/80" />
                <span className="text-[11px] text-white/60 font-mono ms-1">main.py</span>
                <span className="ms-auto inline-flex items-center gap-1 text-[11px] font-bold text-[#5BB9A0]">
                  <Play className="w-3 h-3 fill-current" />
                  تشغيل
                </span>
              </div>
              <div dir="ltr" className="p-3 font-mono text-[11px] leading-[1.9] text-white/80 text-left">
                <div>
                  <span className="text-[#5BB9A0]">for</span> i{' '}
                  <span className="text-[#5BB9A0]">in</span>{' '}
                  <span className="text-[#E5AF4A]">range</span>(
                  <span className="text-white">3</span>):
                </div>
                <div className="ps-4">
                  <span className="text-[#5BB9A0]">print</span>(i)
                </div>
              </div>
              <div className="mt-auto px-3 pb-3 flex items-center gap-1.5 text-[11px] text-white/50">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#5BB9A0] shrink-0" />
                <span>تم التشغيل بنجاح — 0 1 2</span>
              </div>
            </div>
          </div>

          {/* Smaller card: follow-up */}
          <div className="bg-surface rounded-card p-6 border border-line shadow-nile-1 space-y-3.5 text-start">
            <div className="w-10 h-10 rounded-field bg-bg-alt text-primary flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-base font-title font-bold text-ink">متابعة تقدّمك أولاً بأول</h3>
            <p className="text-xs text-ink-muted leading-[1.8]">
              تقارير أسبوعية توضح نقاط قوتك.
            </p>
            <div className="space-y-2 pt-1" aria-hidden="true">
              <div className="h-1.5 rounded-full bg-line overflow-hidden">
                <div className="h-full w-[85%] bg-primary rounded-full" />
              </div>
              <div className="h-1.5 rounded-full bg-line overflow-hidden">
                <div className="h-full w-[60%] bg-accent rounded-full" />
              </div>
              <div className="h-1.5 rounded-full bg-line overflow-hidden">
                <div className="h-full w-[90%] bg-gold rounded-full" />
              </div>
            </div>
          </div>

          {/* Smaller card: learning outcomes */}
          <div className="bg-surface rounded-card p-6 border border-line shadow-nile-1 space-y-3.5 text-start">
            <div className="w-10 h-10 rounded-field bg-bg-alt text-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-title font-bold text-ink">
              محتوى متوافق مع نواتج التعلم
            </h3>
            <p className="text-xs text-ink-muted leading-[1.8]">
              أسئلة وشروحات مطابقة لكتيب المفاهيم.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-bg-alt text-ink-muted">
                نواتج التعلم
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-bg-alt text-ink-muted">
                كتيب المفاهيم
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-bg-alt text-ink-muted">
                مواصفات الوزارة
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BenefitsSection;
