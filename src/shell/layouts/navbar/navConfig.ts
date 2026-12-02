import type { LucideIcon } from 'lucide-react';
import { BookOpen, Code2, CreditCard, HelpCircle, Terminal } from 'lucide-react';

export const COPYRIGHT_YEAR = new Date().getFullYear();

export interface NavItemConfig {
  href: string;
  label: string;
  mobileLabel?: string;
  exact?: boolean;
  isPlayground?: boolean;
}

export const PUBLIC_NAV_ITEMS: readonly NavItemConfig[] = [
  { href: '/', label: 'الرئيسية', exact: true },
  { href: '/curriculum', label: 'المنهج', mobileLabel: 'المنهج النظري' },
  { href: '/programming', label: 'المسار العملي' },
  {
    href: '/playground',
    label: 'محرر الأكواد',
    mobileLabel: 'محرر الأكواد أونلاين',
    isPlayground: true,
  },
  { href: '/pricing', label: 'الأسعار' },
];

export const AUTH_NAV_ITEMS: readonly NavItemConfig[] = [
  { href: '/dashboard', label: 'نظرة عامة', mobileLabel: 'لوحة الطالب', exact: true },
  { href: '/curriculum', label: 'المنهج', mobileLabel: 'المنهج النظري' },
  { href: '/programming', label: 'المسار العملي' },
  {
    href: '/playground',
    label: 'محرر الأكواد',
    mobileLabel: 'محرر الأكواد أونلاين',
    isPlayground: true,
  },
  { href: '/progress', label: 'الاختبارات', mobileLabel: 'التقدم والاختبارات' },
  { href: '/pricing', label: 'الاشتراك' },
];

export interface MarketingNavLinkItem {
  href: string;
  label: string;
  mobileLabel: string;
  subtitle: string;
  badge?: string;
  icon: LucideIcon;
  iconTone: string;
}

export const MARKETING_NAV_LINKS: readonly MarketingNavLinkItem[] = [
  {
    href: '/curriculum',
    label: 'المنهج',
    mobileLabel: 'المنهج الدراسي',
    subtitle: 'دروس ونواتج التعلم',
    icon: BookOpen,
    iconTone: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  {
    href: '/programming',
    label: 'المسار العملي',
    mobileLabel: 'المسار العملي',
    subtitle: 'تطبيق Python و JS',
    icon: Code2,
    iconTone: 'bg-sky-500/12 text-sky-700 dark:text-sky-300',
  },
  {
    href: '/playground',
    label: 'محرر الأكواد',
    mobileLabel: 'محرر الأكواد أونلاين',
    subtitle: 'كتابة وتشغيل الكود بالمتصفح',
    badge: 'IDE',
    icon: Terminal,
    iconTone: 'bg-[var(--gold)]/15 text-[var(--gold-ink)]',
  },
  {
    href: '/pricing',
    label: 'الباقات',
    mobileLabel: 'باقات الاشتراك',
    subtitle: 'خطط الوحدات والمنهج',
    icon: CreditCard,
    iconTone: 'bg-teal-500/12 text-teal-700 dark:text-teal-300',
  },
  {
    href: '/#faq',
    label: 'الأسئلة الشائعة',
    mobileLabel: 'الأسئلة الشائعة',
    subtitle: 'أجوبة سريعة للطلاب',
    icon: HelpCircle,
    iconTone: 'bg-purple-500/12 text-purple-700 dark:text-purple-300',
  },
];

export function isNavbarItemActive(currentPath: string, item: NavItemConfig): boolean {
  if (item.exact) {
    if (item.href === '/') {
      return currentPath === '/' || currentPath === '' || currentPath === '/landing';
    }
    return currentPath === item.href;
  }
  return currentPath === item.href || currentPath.startsWith(`${item.href}/`);
}

export function isMarketingRouteActive(
  pathname: string | null,
  href: string,
  activeHash: string,
): boolean {
  if (!pathname) return false;
  if (href === '/#faq') {
    return pathname === '/' && activeHash === '#faq';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
