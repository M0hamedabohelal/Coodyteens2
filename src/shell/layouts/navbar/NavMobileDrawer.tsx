'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import {
  MARKETING_NAV_LINKS,
  type NavItemConfig,
  isMarketingRouteActive,
  isNavbarItemActive,
} from './navConfig';

interface AppDrawerProps {
  variant: 'app';
  currentPath: string;
  navItems: readonly NavItemConfig[];
  showPublicNav: boolean;
  isAdmin: boolean;
  isAdminActive: boolean;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

interface MarketingDrawerProps {
  variant: 'marketing';
  pathname: string | null;
  activeHash: string;
  isAuthenticated: boolean;
  onSelectHash: (hash: string) => void;
  onClose: () => void;
}

export type NavMobileDrawerProps = AppDrawerProps | MarketingDrawerProps;

export const NavMobileDrawer: React.FC<NavMobileDrawerProps> = (props) => {
  if (props.variant === 'marketing') {
    const { pathname, activeHash, isAuthenticated, onSelectHash, onClose } = props;
    return (
      <div className="lg:hidden mt-3 p-3 sm:p-3.5 bg-[var(--surface)]/95 dark:bg-[#0F1B17]/95 backdrop-blur-xl rounded-2xl border border-[var(--line)] shadow-2xl shadow-[var(--ink)]/10 space-y-2 font-heading animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MARKETING_NAV_LINKS.map((item, idx) => {
            const active = isMarketingRouteActive(pathname, item.href, activeHash);
            const Icon = item.icon;
            const isLastOdd =
              idx === MARKETING_NAV_LINKS.length - 1 && MARKETING_NAV_LINKS.length % 2 === 1;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                onClick={() => {
                  onSelectHash(item.href === '/#faq' ? '#faq' : '');
                  onClose();
                }}
                aria-current={active ? 'page' : undefined}
                className={`group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
                  isLastOdd ? 'sm:col-span-2' : ''
                } ${
                  active
                    ? 'bg-[var(--primary)]/10 border-[var(--primary)]/30 text-[var(--primary)] shadow-2xs'
                    : 'bg-[var(--bg-alt)]/65 hover:bg-[var(--primary-soft)]/40 border-[var(--line)]/55 hover:border-[var(--primary)]/25 text-[var(--ink)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.iconTone}`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 text-start">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-[13px] font-bold truncate">
                        {item.mobileLabel}
                      </span>
                      {item.badge && (
                        <span className="text-xs px-1.5 py-0.5 rounded-md font-mono font-bold bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--line)]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[var(--ink-muted)] block truncate mt-0.5 font-body">
                      {item.subtitle}
                    </span>
                  </div>
                </div>
                <ChevronLeft
                  aria-hidden="true"
                  className="w-4 h-4 text-[var(--ink-muted)] shrink-0 transition-transform group-hover:-translate-x-0.5 ltr:rotate-180 group-hover:text-[var(--primary)]"
                />
              </Link>
            );
          })}
        </div>

        {!isAuthenticated && (
          <div className="sm:hidden pt-2 mt-1 border-t border-[var(--line)]/80 grid grid-cols-2 gap-2">
            <Link
              href="/login"
              prefetch={false}
              onClick={onClose}
              className="text-center py-2.5 px-3 rounded-xl border border-[var(--line)] bg-[var(--bg-alt)]/50 hover:bg-[var(--bg-alt)] text-[var(--ink)] text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/signup"
              prefetch={false}
              onClick={onClose}
              className="text-center py-2.5 px-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-[var(--bg)] text-xs font-bold shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
            >
              إنشاء حساب جديد
            </Link>
          </div>
        )}
      </div>
    );
  }

  const { currentPath, navItems, showPublicNav, isAdmin, isAdminActive, onNavigate, onLogout } =
    props;

  return (
    <div className="lg:hidden border-t border-[var(--line)] bg-[var(--surface)] px-4 pt-3 pb-6 space-y-2 shadow-lg animate-fade-in">
      <div className="space-y-1">
        {navItems.map((item) => {
          const active = isNavbarItemActive(currentPath, item);
          return (
            <button
              key={item.href}
              type="button"
              onClick={() => onNavigate(item.href)}
              aria-current={active ? 'page' : undefined}
              className={`w-full text-start px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-between transition-colors border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 cursor-pointer ${
                active
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold border-[var(--primary)]/25'
                  : 'border-transparent hover:bg-[var(--bg-alt)] text-[var(--ink)]'
              }`}
            >
              <span>{item.mobileLabel ?? item.label}</span>
              {item.isPlayground && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded font-mono ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--primary)] border border-[var(--primary)]/20'
                      : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]'
                  }`}
                >
                  IDE
                </span>
              )}
            </button>
          );
        })}

        {showPublicNav ? (
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            aria-current={currentPath === '/login' ? 'page' : undefined}
            className={`w-full text-start px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 cursor-pointer ${
              currentPath === '/login'
                ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                : 'text-[var(--primary)] hover:bg-[var(--primary-soft)]'
            }`}
          >
            تسجيل الدخول
          </button>
        ) : (
          <>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                aria-current={isAdminActive ? 'page' : undefined}
                className={`w-full text-start px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 cursor-pointer ${
                  isAdminActive
                    ? 'bg-[var(--primary)] text-white dark:text-[var(--bg)] font-bold'
                    : 'text-[var(--primary)] hover:bg-[var(--primary-soft)]'
                }`}
              >
                لوحة الإدارة
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="w-full text-start px-4 py-2.5 rounded-xl font-semibold text-sm text-[var(--danger)] hover:bg-[var(--danger)]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger)]/40 cursor-pointer"
            >
              تسجيل الخروج
            </button>
          </>
        )}
      </div>
    </div>
  );
};
