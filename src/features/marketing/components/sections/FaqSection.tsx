import { ChevronDown } from 'lucide-react';

export function FaqSection() {
  const faqs = [
    {
      q: 'هل المنهج مطابق لقرارات وزارة التربية والتعليم للعام الدراسي الحالي؟',
      a: 'نعم، جميع الدروس والاختبارات مطابقة لنواتج التعلم الوزارية وكتيب المفاهيم.',
    },
    {
      q: 'هل يمكنني كتابة وتشغيل كود Python من التابلت أو الموبايل؟',
      a: 'نعم، المحرر يعمل داخل المتصفح على التابلت والموبايل بدون أي تطبيقات.',
    },
    {
      q: 'ما هي طرق الدفع المتاحة للاشتراك في المنصة؟',
      a: 'فودافون كاش وأورنج كاش واتصالات كاش، إضافة إلى البطاقات البنكية وميزة.',
    },
    {
      q: 'ما الذي يحصل عليه الطالب داخل كل درس ووحدة؟',
      a: 'كل درس فيه شرح وبنك أسئلة بتصحيح فوري، والمسار العملي فيه محرر كود متكامل.',
    },
    {
      q: 'كيف تساعدني المنصة على الاستعداد لامتحان التابلت؟',
      a: 'بنك أسئلة يحاكي التابلت مع مؤقت زمني وتدريب على اختيار الإجابات.',
    },
    {
      q: 'هل يستمر اشتراكي فعالاً حتى نهاية العام الدراسي؟',
      a: 'نعم، اشتراكك يظل فعالاً حتى نهاية العام الدراسي.',
    },
  ];

  return (
    <section id="faq" className="py-16 sm:py-20 border-t border-line/60 bg-bg-alt/30">
      <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-title font-semibold text-primary px-3.5 py-1 rounded-field bg-primary-soft">
            الأسئلة الشائعة
          </span>
          <h2 className="text-2xl sm:text-3xl font-title font-bold text-ink">
            إجابات واضحة على كل ما قد يشغلك
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <details
              key={faq.q}
              open={idx === 0}
              className="group bg-surface rounded-card border border-line overflow-hidden transition-all text-start"
            >
              <summary className="w-full flex items-center justify-between p-5 text-start font-title font-bold text-ink text-sm sm:text-base cursor-pointer hover:bg-bg-alt/50 transition-colors list-none [&::-webkit-details-marker]:hidden">
                <span className="flex-1 ps-1">{faq.q}</span>
                <ChevronDown
                  className="w-4 h-4 text-ink-muted transition-transform duration-200 shrink-0 group-open:rotate-180 group-open:text-primary"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-ink-muted leading-[1.8] border-t border-line/40">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
