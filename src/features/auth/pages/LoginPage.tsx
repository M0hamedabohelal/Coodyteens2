'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, Mail } from 'lucide-react';
import { useLoginForm } from '@/features/auth/model/useLoginForm';
import { LoginBrandPanel } from '@/features/auth/components/LoginBrandPanel';

function LoginFormContent() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const errorParam = searchParams.get('error');

  // Form state + submit logic live in useLoginForm (mirrors useSignUpForm).
  const {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    error,
    loading,
    notice,
    setNotice,
    handleSubmit,
  } = useLoginForm(nextParam, errorParam);

  return (
    <main className="min-h-screen bg-transparent text-[var(--ink)] font-body flex flex-col lg:flex-row">
      <div className="w-full lg:w-5/12 flex flex-col justify-between p-6 sm:p-12 lg:p-16">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] mb-8 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-lg"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>

          <div className="max-w-md mx-auto lg:mx-0">
            <h1 className="text-3xl font-bold font-heading text-[var(--ink)] mb-2">تسجيل الدخول</h1>
            <p className="text-sm text-[var(--ink-muted)] mb-8 leading-relaxed">
              أهلاً بك مجدداً في منصة المتفوق. أدخل بياناتك لمتابعة دروسك وتدريباتك.
            </p>

            {error && (
              <div className="p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-[var(--accent)] text-xs font-medium mb-6">
                {error}
              </div>
            )}

            {notice && (
              <div
                role="status"
                aria-live="polite"
                className="p-3.5 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary)]/30 text-[var(--primary)] text-xs font-medium mb-6"
              >
                {notice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
                >
                  البريد الإلكتروني
                </label>
                <div className="relative" dir="ltr">
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@motafawweq.edu.eg"
                    className="w-full h-12 px-4 ps-10 rounded-field bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors text-start"
                  />
                  <Mail className="w-4 h-4 text-[var(--ink-muted)] absolute start-3.5 top-4 pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[var(--ink)]"
                  >
                    كلمة المرور
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        'لاستعادة كلمة المرور، تواصل مع الدعم الفني عبر واتساب المنصة وسنرسل لك رابط إعادة التعيين.',
                      )
                    }
                    className="text-xs text-[var(--primary)] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <div className="relative" dir="ltr">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-12 px-4 ps-10 rounded-field bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors text-start"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="w-10 h-10 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] absolute start-1 top-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-lg"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-2 rounded-btn font-semibold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-[var(--bg)] shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
              >
                {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[var(--line)] text-center text-xs text-[var(--ink-muted)]">
              <span>ليس لديك حساب على المنصة؟ </span>
              <Link
                href="/signup"
                className="text-[var(--primary)] hover:underline font-bold inline-flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
              >
                <span>إنشاء حساب جديد</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-[var(--ink-muted)]">
          CodyTeens &copy; 2026. جميع الحقوق محفوظة لطلاب جمهورية مصر العربية.
        </div>
      </div>

      <LoginBrandPanel />
    </main>
  );
}

export function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
          جاري التحميل...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}

export default LoginPage;
