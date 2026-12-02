import Link from 'next/link';
import { Metadata } from 'next';

export const revalidate = 300;
import { FileCheck, ArrowRight, BookOpen, AlertTriangle, Scale, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'الشروط والأحكام وسياسة الاستخدام | منصة CodyTeens',
  description:
    'الشروط والأحكام وسياسة الاشتراكات والاستخدام العادل لمنصة CodyTeens التعليمية لطلاب المرحلة الثانوية.',
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation Breadcrumb */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--primary)] transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى الصفحة الرئيسية</span>
        </Link>

        {/* Header */}
        <div className="border-b border-[var(--line)] pb-6 space-y-3 text-start">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-semibold">
            <Scale className="w-4 h-4" />
            <span>اتفاقية الاستخدام والاشتراك الأكاديمي</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-heading font-bold text-[var(--ink)]">
            الشروط والأحكام العامة
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            آخر تحديث: 20 نوفمبر 2026 • تنظم هذه الوثيقة العلاقة بين منصة CodyTeens التعليمية
            والطلاب وأولياء الأمور.
          </p>
        </div>

        {/* Body Content */}
        <div className="space-y-8 text-start leading-relaxed text-sm sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>١. قبول الشروط وإنشاء الحساب</span>
              <FileCheck className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)]">
              بإنشاء حساب على منصة CodyTeens أو تسجيل الدخول إليها، فإنك تقر وتوافق على الالتزام
              الكامل بهذه الشروط. يتعهد الطالب بتقديم بيانات صحيحة ومطابقة لواقع قيده الدراسي،
              ويتحمل مسؤولية الحفاظ على سرية كلمة المرور الخاصة بحسابه.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>٢. الملكية الفكرية وحماية المحتوى</span>
              <BookOpen className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)]">
              جميع المواد التعليمية، المحاور النظرية، بنك الأسئلة، الاختبارات، والأكواد البرمجية
              المتوفرة على المنصة هي ملكية فكرية حصرية لمنصة CodyTeens ومحمية بموجب قوانين حماية
              الملكية الفكرية المصرية والدولية:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ink-muted)] ps-4">
              <li>
                يُحظر تماماً تسجيل، نسخ، إعادة نشر، بيع، أو مشاركة أي جزء من المحتوى خارج المنصة.
              </li>
              <li>
                الحساب والاشتراك شخصي وخاص بالطالب المسجل، ولا يجوز مشاركة بيانات الدخول مع أطراف
                أخرى.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>٣. سياسة الاشتراكات وأكواد الشحن</span>
              <ShieldCheck className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)]">
              تتيح المنصة اشتراكات فصلية (ترم كامل) واشتراكات بالوحدة الدراسية:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ink-muted)] ps-4">
              <li>
                أكواد الشحن الرسمية مخصصة للاستخدام الفردي لمرة واحدة وتُرتبط بالحساب المفعل فور
                استردادها.
              </li>
              <li>
                اشتراك الترم يمنح الطالب صلاحية الوصول لكافة وحدات واختبارات الصف الدراسي المحدد
                طوال الفصل الدراسي.
              </li>
              <li>اشتراك الوحدة يمنح الطالب صلاحية الوصول لدروس واختبارات تلك الوحدة المحددة.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>٤. الاستخدام العادل ومعمل الأكواد البرمجية</span>
              <AlertTriangle className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)]">
              يُوفر معمل الأكواد (Code Playground) لتدريب الطلاب على البرمجة وحل المسائل العملية:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ink-muted)] ps-4">
              <li>
                يُحظر كتابة أو تنفيذ أي برمجيات خبيثة، أو محاولة استغلال ثغرات أو التحايل على حدود
                بيئة التشغيل.
              </li>
              <li>
                تحتفظ المنصة بالحق في تعليق أو إنهاء أي حساب يثبت قيامه بمحاولات اختراق أو سلوك يضر
                بسلامة النظام.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
