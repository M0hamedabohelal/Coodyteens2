import Link from 'next/link';
import { BookOpen, Code2, ArrowLeft, CheckCircle2 } from 'lucide-react';

export function TracksSection() {
  return (
    <section id="tracks" className="py-16 sm:py-24">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-[720px] mx-auto space-y-3">
          <span className="text-xs font-title font-semibold text-primary px-3.5 py-1 rounded-field bg-primary-soft">
            المسارات التعليمية
          </span>
          <h2 className="text-2xl sm:text-3xl font-title font-bold text-ink">
            مساران متكاملان لبناء فهم حقيقي
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            توازن دقيق بين الأساسيات النظرية المقررة وزارياً، والتدريب البرمجي العملي الذي يمنحك
            مهارات حقيقية للمستقبل.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Track 1: Theoretical Curriculum */}
          <div className="bg-surface rounded-card p-5 sm:p-8 border border-line shadow-nile-1 flex flex-col justify-between space-y-8 text-start">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-field bg-primary-soft text-primary flex items-center justify-center font-bold">
                  <BookOpen className="w-6 h-6" />
                </div>
                <span className="text-xs font-title font-semibold px-3 py-1 rounded-field bg-bg-alt text-ink-muted">
                  4 وحدات • 16 درساً
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-title font-bold text-ink">
                  المنهج النظري والامتحانات
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed mt-2">
                  شرح كامل للمنهج الوزاري مع امتحانات تابلت محاكية.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-alt text-xs font-title font-bold text-ink">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  نواتج التعلم الوزارية
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-alt text-xs font-title font-bold text-ink">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  تصحيح فوري للإجابات
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-alt text-xs font-title font-bold text-ink">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  امتحانات وحدات تراكمية
                </span>
              </div>
            </div>

            <Link
              href="/curriculum"
              prefetch={false}
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-btn bg-surface hover:bg-bg-alt text-primary font-title font-semibold text-sm border border-line transition-colors"
            >
              <span>استعراض المنهج النظري</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </Link>
          </div>

          {/* Track 2: Practical Programming */}
          <div className="bg-surface rounded-card p-5 sm:p-8 border border-line shadow-nile-1 flex flex-col justify-between space-y-8 text-start">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-field bg-accent-soft text-accent flex items-center justify-center font-bold">
                  <Code2 className="w-6 h-6" />
                </div>
                <span className="text-xs font-title font-semibold px-3 py-1 rounded-field bg-bg-alt text-ink-muted">
                  Python & JavaScript
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-title font-bold text-ink">
                  المسار العملي وكتابة الكود
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed mt-2">
                  برمجة تفاعلية بالمتغيرات والشروط والتكرار عبر محرر مدمج.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-alt text-xs font-title font-bold text-ink">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  محرر كود فوري
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-alt text-xs font-title font-bold text-ink">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  خوارزميات وخرائط تدفق
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-alt text-xs font-title font-bold text-ink">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  تحديات وتصحيح تلقائي
                </span>
              </div>
            </div>

            <Link
              href="/programming"
              prefetch={false}
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-btn bg-surface hover:bg-bg-alt text-accent font-title font-semibold text-sm border border-line transition-colors"
            >
              <span>استعراض المسار البرمجي</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TracksSection;
