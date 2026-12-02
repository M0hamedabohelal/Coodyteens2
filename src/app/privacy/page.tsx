import Link from 'next/link';
import { Metadata } from 'next';

export const revalidate = 300;
import { Shield, Lock, FileText, ArrowRight, UserCheck, Eye, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'سياسة الخصوصية وحماية البيانات | منصة CodyTeens',
  description:
    'سياسة الخصوصية وحماية البيانات الشخصية لمنصة CodyTeens التعليمية وفقاً لقانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020.',
};

export default function PrivacyPage() {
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
            <Shield className="w-4 h-4" />
            <span>الامتثال لقانون حماية البيانات الشخصية رقم 151 لسنة 2020</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-heading font-bold text-[var(--ink)]">
            سياسة الخصوصية وسرية البيانات
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            آخر تحديث: 20 نوفمبر 2026 • تلتزم منصة CodyTeens بأعلى معايير حماية وخصوصية بيانات
            الطلاب وأولياء الأمور.
          </p>
        </div>

        {/* Body Content */}
        <div className="space-y-8 text-start leading-relaxed text-sm sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>١. البيانات التي نجمعها</span>
              <FileText className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)]">
              تجمع منصة CodyTeens البيانات الضرورية فقط لتقديم الخدمة التعليمية المعتمدة ومتابعة
              التحصيل الدراسي:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ink-muted)] ps-4">
              <li>
                <strong>بيانات الطالب الأساسية:</strong> الاسم ثلاثي/رباعي، البريد الإلكتروني، والصف
                الدراسي (الأول أو الثاني الثانوي).
              </li>
              <li>
                <strong>بيانات التواصل والمتابعة:</strong> رقم هاتف الطالب ورقم هاتف ولي الأمر
                (لإرسال تقارير الحضور والتقدم والتقييم الدوري).
              </li>
              <li>
                <strong>البيانات الأكاديمية:</strong> نتائج الاختبارات القبلية والبعدية، تقدم
                الدروس، والمحاولات التدريبية في معمل الأكواد.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>٢. كيف نستخدم ونعالج بياناتك</span>
              <UserCheck className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)]">
              نستخدم البيانات المسجلة لتحقيق الأغراض التعليمية المصرح بها حصراً:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ink-muted)] ps-4">
              <li>إدارة الحساب المدرسي وتخصيص تجربة التعلم المناسبة لصف الطالب الدراسي.</li>
              <li>تأمين الوصول للمحتوى المدفوع والتحقق من صلاحية أكواد الشحن والاشتراكات.</li>
              <li>إرسال تنبيهات الأداء والشهادات وتقارير المتابعة لولي الأمر.</li>
              <li>
                <strong>نؤكد بشكل قاطع:</strong> لا نقوم مطلقاً ببيع، تأجير، أو مشاركة بيانات الطلاب
                أو أولياء الأمور مع أي طرف ثالث لأغراض تسويقية أو تجارية.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>٣. الأمان وحماية كلمات المرور</span>
              <Lock className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)]">تطبق المنصة معايير أمان مصرفية مشددة:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ink-muted)] ps-4">
              <li>
                تُحفظ كلمات المرور بتشفير غير قابل للعكس عبر خوارزمية <code>scrypt</code> المشددة مع
                أملاح عشوائية (Salted Hashes).
              </li>
              <li>
                تُحمى الجلسات برموز مصادقة مشفرة بتوقيع HMAC-SHA256 عبر ملفات تعريف ارتباط آمنة
                (HttpOnly, Secure, SameSite=Lax) لا يمكن قراءتها من متصفح العميل أو اختراقها عبر
                نصوص XSS.
              </li>
              <li>
                تطبيق تدابير الحماية من هجمات التخمين الآلي عبر تقييد معدل الطلبات (Rate Limiting)
                وتأمين نقاط النهاية ضد هجمات تزوير الطلبات عبر المواقع (CSRF).
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>٤. حقوق الطلاب وأولياء الأمور</span>
              <Eye className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)]">
              وفقاً للقوانين المصرية ذات الصلة، يحق للطالب أو ولي أمره في أي وقت:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ink-muted)] ps-4">
              <li>الاطلاع على كافة البيانات الشخصية وسجلات الأداء المسجلة في حسابه.</li>
              <li>طلب تصحيح أو تحديث أي بيانات اتصال خاطئة أو قديمة.</li>
              <li>
                طلب حذف الحساب وجميع البيانات الشخصية المرتبطة به بصورة نهائية من خوادم المنصة.
              </li>
            </ul>
          </section>

          <section className="space-y-3 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)]">
            <h2 className="text-lg font-heading font-bold text-[var(--ink)] flex items-center justify-end gap-2">
              <span>٥. التواصل والاستفسارات</span>
              <Mail className="w-5 h-5 text-[var(--primary)]" />
            </h2>
            <p className="text-[var(--ink-muted)] text-xs sm:text-sm">
              لأي استفسار بشأن سياسة الخصوصية أو لطلب حذف أو تصحيح بيانات الحساب، يمكنك التواصل
              مباشرة مع مسؤول حماية البيانات عبر البريد الإلكتروني:
            </p>
            <div className="pt-2 text-end font-mono text-xs text-[var(--primary)] font-bold">
              privacy@codyteens.edu.eg
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
