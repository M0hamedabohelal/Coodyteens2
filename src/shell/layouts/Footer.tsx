'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { BookOpen, Code2, ShieldCheck } from 'lucide-react';
import { COPYRIGHT_YEAR } from './navbar/navConfig';

const footerLinkFocus =
  'rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]';

const MARKETING_CURRICULUM_LINKS = [
  { href: '/curriculum', label: 'المنهج النظري' },
  { href: '/programming', label: 'مسار Python العملي' },
  { href: '/playground', label: 'محرر الأكواد التفاعلي' },
];

const MARKETING_PLATFORM_LINKS = [
  { href: '/pricing', label: 'باقات الاشتراك' },
  { href: '/#faq', label: 'الأسئلة الشائعة' },
  { href: '/login', label: 'تسجيل الدخول' },
];

export interface FooterProps {
  variant?: 'app' | 'marketing';
  onNavigate?: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ variant = 'app', onNavigate }) => {
  const router = useRouter();
  const handleNav = onNavigate ?? ((path: string) => router.push(path));

  if (variant === 'marketing') {
    return (
      <footer className="border-t border-line bg-surface/60 py-12 sm:py-16 text-xs text-ink-muted font-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-line/60 text-start">
            <div className="space-y-3 md:col-span-1">
              <Link
                href="/"
                className="flex items-center gap-2.5 group w-fit focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded-lg"
              >
                <div className="relative w-9 h-9 rounded-full border-2 border-amber-400/80 shadow-xs flex items-center justify-center overflow-hidden shrink-0 bg-white/10 dark:bg-[var(--bg-alt)]">
                  <Image
                    src="/logo-mascot-characters-v2.webp"
                    alt="شعار CodyTeens"
                    width={36}
                    height={36}
                    className="w-full h-full object-contain p-0.5 select-none"
                  />
                </div>
                <span className="text-lg font-bold text-ink font-heading group-hover:text-primary transition-colors">
                  CodyTeens
                </span>
              </Link>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-bold text-ink text-sm">المنهج الدراسي</h2>
              <ul className="space-y-2">
                {MARKETING_CURRICULUM_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      className={`hover:text-primary transition-colors ${footerLinkFocus}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-bold text-ink text-sm">المنصة والاشتراك</h2>
              <ul className="space-y-2">
                {MARKETING_PLATFORM_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      className={`hover:text-primary transition-colors ${footerLinkFocus}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-bold text-ink text-sm">الدعم الأكاديمي</h2>
              <span className="inline-block px-2.5 py-1 rounded-field bg-bg-alt text-ink font-mono text-xs">
                support@codyteens.com
              </span>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
            <p>© {COPYRIGHT_YEAR} منصة CodyTeens التعليمية. جميع الحقوق محفوظة.</p>
            <div className="flex items-center gap-4">
              <Link
                href="/privacy"
                prefetch={false}
                className="hover:text-primary transition-colors underline-offset-4 hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                سياسة الخصوصية
              </Link>
              <span>•</span>
              <Link
                href="/terms"
                prefetch={false}
                className="hover:text-primary transition-colors underline-offset-4 hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                الشروط والأحكام
              </Link>
            </div>
            <p className="font-body">صُممت بعناية وفق معايير وزارة التربية والتعليم المصرية</p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[var(--surface)] text-[var(--ink)] mt-16 border-t border-[var(--line)] transition-colors duration-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12 text-start">
          <div className="md:col-span-2 space-y-4">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="flex items-center gap-2.5 cursor-pointer group w-fit select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded-lg"
            >
              <div className="relative w-9 h-9 rounded-full border-2 border-amber-400/80 shadow-xs flex items-center justify-center overflow-hidden shrink-0 bg-white/10 dark:bg-[var(--bg-alt)]">
                <Image
                  src="/logo-mascot-characters-v2.webp"
                  alt="شعار CodyTeens"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain p-0.5 select-none"
                />
              </div>
              <div className="text-start">
                <span className="text-xl font-bold text-[var(--ink)] tracking-tight font-heading group-hover:text-[var(--primary)] transition-colors leading-none block">
                  CodyTeens
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)] block mt-1 tracking-wide">
                  تعلّم .. طبّق .. تنجح
                </span>
              </div>
            </button>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] pt-2">
              <ShieldCheck className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
              <span>مصممة طبقاً لكتيب المفاهيم ونواتج التعلم الوزارية</span>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider font-heading">
              مسارات التعلم
            </h2>
            <ul className="space-y-2 text-xs text-[var(--ink-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('/curriculum')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                  <span>المنهج النظري (4 وحدات)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('/programming')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                  <span>المسار البرمجي العملي</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('/playground')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <Code2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>محرر الأكواد أونلاين (IDE)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('/progress')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <span>سجل الإنجاز والدرجات</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('/grades')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <span>تغيير الصف الدراسي</span>
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider font-heading">
              الدعم والخدمات
            </h2>
            <ul className="space-y-2 text-xs text-[var(--ink-muted)]">
              {[
                { href: '/pricing', label: 'خطط الاشتراك والدفع' },
                ...(process.env.NODE_ENV !== 'production'
                  ? [{ href: '/design', label: 'نظام التصميم (Design System)' }]
                  : []),
                { href: '/settings', label: 'إعدادات الحساب' },
                { href: '/privacy', label: 'سياسة الخصوصية' },
                { href: '/terms', label: 'الشروط والأحكام' },
              ].map((item) => (
                <li key={item.href}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.href)}
                    className={`hover:text-[var(--primary)] transition-colors cursor-pointer ${footerLinkFocus}`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <p>© {COPYRIGHT_YEAR} CodyTeens. جميع الحقوق محفوظة لطلاب مصر.</p>
          <div className="flex items-center gap-1">
            <span>صُنع بإتقان وتفانٍ لتعليم أفضل في مصر</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
