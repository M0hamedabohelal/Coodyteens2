'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  Phone,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useSignUpForm } from '@/features/auth/model/useSignUpForm';
import { SignUpBrandPanel } from '@/features/auth/components/SignUpBrandPanel';
import { SignUpGradeSelector } from '@/features/auth/components/SignUpGradeSelector';

function SignUpFormContent() {
  const searchParams = useSearchParams();
  const form = useSignUpForm(searchParams.get('next'));

  return (
    <main className="min-h-screen bg-transparent text-[var(--ink)] font-body flex flex-col lg:flex-row">
      <div className="w-full lg:w-6/12 xl:w-5/12 flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] mb-6 transition-colors rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>

          <div className="max-w-lg mx-auto lg:mx-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>انضم لطلاب المتفوق</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--ink)] mb-2">
              إنشاء حساب طالب جديد
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">
              سجل بياناتك وسيتم فتح وتخصيص المنهج الدراسي واختبارات التابلت المناسبة لصفك فورياً.
            </p>

            {form.error && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium mb-6 flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                <span>{form.error}</span>
              </div>
            )}

            <form onSubmit={form.handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
                >
                  اسم الطالب بالكامل <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="signup-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => form.setName(e.target.value)}
                    placeholder="مثال: يوسف أحمد محمود"
                    className="w-full h-11 px-4 ps-10 rounded-field bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors"
                    required
                  />
                  <UserIcon
                    className="w-4 h-4 text-[var(--ink-muted)] absolute start-3.5 top-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
                >
                  البريد الإلكتروني <span className="text-red-500">*</span>
                </label>
                <div className="relative" dir="ltr">
                  <input
                    id="signup-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => form.setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full h-11 px-4 ps-10 rounded-field bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors text-start"
                    required
                  />
                  <Mail
                    className="w-4 h-4 text-[var(--ink-muted)] absolute start-3.5 top-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="signup-student-phone"
                    className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
                  >
                    رقم هاتف الطالب <span className="text-red-500">*</span>
                  </label>
                  <div className="relative" dir="ltr">
                    <input
                      id="signup-student-phone"
                      type="tel"
                      value={form.studentPhone}
                      onChange={(e) => form.setStudentPhone(e.target.value)}
                      placeholder="01012345678"
                      maxLength={11}
                      className="w-full h-11 px-4 ps-10 rounded-field bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors text-start"
                      required
                    />
                    <Phone
                      className="w-4 h-4 text-[var(--ink-muted)] absolute start-3.5 top-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-xs text-[var(--ink-muted)] mt-1 block">
                    رقم فودافون / أورانج / اتصالات / وي
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="signup-parent-phone"
                    className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
                  >
                    رقم هاتف ولي الأمر <span className="text-red-500">*</span>
                  </label>
                  <div className="relative" dir="ltr">
                    <input
                      id="signup-parent-phone"
                      type="tel"
                      value={form.parentPhone}
                      onChange={(e) => form.setParentPhone(e.target.value)}
                      placeholder="01187654321"
                      maxLength={11}
                      className="w-full h-11 px-4 ps-10 rounded-field bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors text-start"
                      required
                    />
                    <Phone
                      className="w-4 h-4 text-[var(--ink-muted)] absolute start-3.5 top-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-xs text-[var(--ink-muted)] mt-1 block">
                    لمتابعة درجات التابلت ونسب الإنجاز
                  </span>
                </div>
              </div>

              <SignUpGradeSelector gradeId={form.gradeId} onSelectGrade={form.setGradeId} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
                  >
                    كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative" dir="ltr">
                    <input
                      id="signup-password"
                      type={form.showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={(e) => form.setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 px-4 ps-10 rounded-field bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors text-start"
                      required
                    />
                    <button
                      type="button"
                      aria-label={form.showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      onClick={() => form.setShowPassword(!form.showPassword)}
                      className="w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] absolute start-1 top-1 transition-colors rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                    >
                      {form.showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-confirm-password"
                    className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
                  >
                    تأكيد كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative" dir="ltr">
                    <input
                      id="signup-confirm-password"
                      type={form.showPassword ? 'text' : 'password'}
                      value={form.confirmPassword}
                      onChange={(e) => form.setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 px-4 ps-10 rounded-field bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors text-start"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={form.loading}
                className="w-full h-12 mt-2 rounded-btn font-semibold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-[var(--bg)] shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
              >
                {form.loading ? 'جاري إنشاء الحساب وتخصيص المنهج...' : 'إنشاء الحساب وبدء التعلم'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[var(--line)] text-center text-xs text-[var(--ink-muted)]">
              <span>لديك حساب بالفعل على المنصة؟ </span>
              <Link
                href="/login"
                className="text-[var(--primary)] hover:underline font-bold inline-flex items-center gap-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <span>تسجيل الدخول</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-[var(--ink-muted)]">
          CodyTeens &copy; 2026. جميع الحقوق محفوظة لطلاب جمهورية مصر العربية.
        </div>
      </div>

      <SignUpBrandPanel />
    </main>
  );
}

export function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
          جاري التحميل...
        </div>
      }
    >
      <SignUpFormContent />
    </Suspense>
  );
}

export default SignUpPage;
