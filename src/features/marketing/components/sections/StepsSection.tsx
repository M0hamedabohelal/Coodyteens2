import { BookOpen, Code2, Trophy } from 'lucide-react';

export function StepsSection() {
  const steps = [
    {
      num: '01',
      title: 'افهم نواتج التعلم',
      desc: 'شروحات مركّزة تغطي نواتج التعلم الوزارية مع أسئلة تفاعلية.',
      icon: BookOpen,
    },
    {
      num: '02',
      title: 'طبّق كود بيدك',
      desc: 'محرر Python وJavaScript داخل المتصفح لتجربة الكود وحل التحديات.',
      icon: Code2,
    },
    {
      num: '03',
      title: 'تدرّب على التابلت',
      desc: 'امتحانات تحاكي منصة التابلت المدرسي مع مؤقت وتصحيح فوري.',
      icon: Trophy,
    },
  ];

  return (
    <section id="steps" className="py-16 sm:py-24 border-t border-line/60 bg-bg-alt/50">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-[720px] mx-auto space-y-3">
          <span className="text-xs font-title font-semibold text-accent px-3.5 py-1 rounded-field bg-accent-soft">
            رحلة التعلّم المتدرّجة
          </span>
          <h2 className="text-2xl sm:text-3xl font-title font-bold text-ink">
            ثلاث خطوات واضحة تقودك للتفوق
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            لا تشتيت ولا حشو. منهجك مقسم إلى مسار منطقي يبدأ باستيعاب المفاهيم ثم تطبيقها والتأكد من
            إتقانها.
          </p>
        </div>

        {/* Steps Grid with connecting line */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Subtle connecting line on desktop */}
          <div className="hidden md:block absolute top-1/3 inset-x-16 h-[2px] bg-line z-0" />

          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative z-10 bg-surface rounded-card p-8 border border-line shadow-nile-1 hover:shadow-nile-2 transition-all space-y-4 text-start"
              >
                <div className="flex items-center justify-between">
                  <span className="text-5xl sm:text-6xl font-title font-bold text-accent font-mono">
                    {step.num}
                  </span>
                  <div className="w-11 h-11 rounded-field bg-primary-soft text-primary flex items-center justify-center font-bold">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-title font-bold text-ink">{step.title}</h3>
                  <p className="text-sm text-ink-muted leading-[1.8]">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default StepsSection;
