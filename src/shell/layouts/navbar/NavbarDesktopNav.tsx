'use client';

import React from 'react';
import Link from 'next/link';
import { Code2, ShieldCheck } from 'lucide-react';
import {
  MARKETING_NAV_LINKS,
  type NavItemConfig,
  isMarketingRouteActive,
  isNavbarItemActive,
} from './navConfig';

interface NavbarDesktopNavProps {
  isMarketing: boolean;
  pathname: string | null;
  activeHash: string;
  currentPath: string;
  desktopNavItems: readonly NavItemConfig[];
  showPublicNav: boolean;
  isAdmin: boolean;
  isAdminActive: boolean;
  onSelectHash: (hash: string) => void;
  onNavigate: (path: string) => void;
}

export const NavbarDesktopNav: React.FC<NavbarDesktopNavProps> = ({
  isMarketing,
  pathname,
  activeHash,
  currentPath,
  desktopNavItems,
  showPublicNav,
  isAdmin,
  isAdminActive,
  onSelectHash,
  onNavigate,
}) => {
  if (isMarketing) {
    return (
      <nav
        aria-label="التنقل الرئيسي"
        className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-[var(--bg-alt)]/75 dark:bg-white/[0.04] border border-[var(--line)]/80 text-xs xl:text-[13px] font-heading font-semibold text-[var(--ink-muted)] whitespace-nowrap"
      >
        {MARKETING_NAV_LINKS.map((item) => {
          const active = isMarketingRouteActive(pathname, item.href, activeHash);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              onClick={() => onSelectHash(item.href === '/#faq' ? '#faq' : '')}
              aria-current={active ? 'page' : undefined}
              className={`px-3 xl:px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                active
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)] shadow-2xs border-[var(--primary)]/25 font-bold'
                  : 'border-transparent hover:bg-[var(--surface)]/80 hover:text-[var(--primary)]'
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-md font-mono font-bold ${
                    active
                      ? 'bg-[var(--primary)]/15 text-[var(--primary)]'
                      : 'bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--line)]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="hidden lg:flex items-center gap-1 text-sm font-semibold text-[var(--ink-muted)] whitespace-nowrap"
    >
      {desktopNavItems.map((item) => {
        const active = isNavbarItemActive(currentPath, item);
        return (
          <button
            key={item.href}
            type="button"
            onClick={() => onNavigate(item.href)}
            aria-current={active ? 'page' : undefined}
            className={`px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
              active
                ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
            }`}
          >
            {item.isPlayground && (
              <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </button>
        );
      })}

      {!showPublicNav && isAdmin && (
        <button
          type="button"
          onClick={() => onNavigate('/admin')}
          aria-current={isAdminActive ? 'page' : undefined}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
            isAdminActive
              ? 'bg-[var(--primary)] text-white dark:text-[var(--bg)] border-[var(--primary)]'
              : 'text-[var(--primary)] bg-[var(--primary-soft)] hover:bg-[var(--primary)] hover:text-white dark:hover:text-[var(--bg)] border-[var(--primary)]/30'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>لوحة الإدارة</span>
        </button>
      )}
    </nav>
  );
};
