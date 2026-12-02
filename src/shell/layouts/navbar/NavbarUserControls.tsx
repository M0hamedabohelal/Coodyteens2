'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, CreditCard, LayoutDashboard, LogOut, Settings, User } from 'lucide-react';
import type { User as AppUser } from '@/shared/types';

interface NavbarUserControlsProps {
  isMarketing: boolean;
  isAuthenticated: boolean;
  user: Pick<AppUser, 'name' | 'email' | 'role'> | null;
  userDropdownOpen: boolean;
  onToggleDropdown: () => void;
  onCloseDropdown: () => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  onStartLearn: () => void;
}

const focusRingClass =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';

export const NavbarUserControls: React.FC<NavbarUserControlsProps> = ({
  isMarketing,
  isAuthenticated,
  user,
  userDropdownOpen,
  onToggleDropdown,
  onCloseDropdown,
  onNavigate,
  onLogout,
  onStartLearn,
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  // Set when the trigger opens the menu from the keyboard, so focus can land
  // on a menuitem once it renders (see the effect below).
  const focusMenuItemOnOpenRef = useRef<number | null>(null);

  useEffect(() => {
    if (userDropdownOpen && focusMenuItemOnOpenRef.current !== null) {
      const requested = focusMenuItemOnOpenRef.current;
      const index =
        requested === -1 ? menuItemRefs.current.length - 1 : requested;
      menuItemRefs.current[index]?.focus();
      focusMenuItemOnOpenRef.current = null;
    }
  }, [userDropdownOpen]);

  const focusMenuItem = (index: number) => {
    const items = menuItemRefs.current;
    if (items.length === 0) return;
    const target = (index + items.length) % items.length;
    items[target]?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (userDropdownOpen) {
        focusMenuItem(e.key === 'ArrowDown' ? 0 : menuItemRefs.current.length - 1);
      } else {
        // -1 means "last item"; resolved once the menu renders (see effect above).
        focusMenuItemOnOpenRef.current = e.key === 'ArrowDown' ? 0 : -1;
        onToggleDropdown();
      }
    }
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusMenuItem(index + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusMenuItem(index - 1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCloseDropdown();
      triggerRef.current?.focus();
    }
  };

  if (isMarketing) {
    if (isAuthenticated) {
      return (
        <Link
          href="/dashboard"
          prefetch={false}
          aria-label="لوحة الطالب"
          className={`inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-btn bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white dark:text-[var(--bg)] font-heading font-bold text-xs sm:text-sm transition-all shadow-sm shadow-[var(--ink)]/20 whitespace-nowrap shrink-0 ${focusRingClass}`}
        >
          <LayoutDashboard className="w-4 h-4 sm:hidden" aria-hidden="true" />
          <span className="hidden sm:inline">لوحة الطالب</span>
          <ArrowLeft className="hidden sm:inline w-4 h-4 ltr:rotate-180" aria-hidden="true" />
        </Link>
      );
    }

    return (
      <>
        <Link
          href="/login"
          prefetch={false}
          className={`hidden sm:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 rounded-btn text-xs xl:text-[13px] font-heading font-bold text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--bg-alt)]/80 border border-transparent hover:border-[var(--line)]/70 transition-all cursor-pointer whitespace-nowrap shrink-0 ${focusRingClass}`}
        >
          <User className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
          <span>تسجيل الدخول</span>
        </Link>

        <Link
          href="/signup"
          prefetch={false}
          aria-label="إنشاء حساب"
          className={`inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-btn bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white dark:text-[var(--bg)] font-heading font-bold text-xs sm:text-sm transition-all shadow-sm shadow-[var(--ink)]/20 cursor-pointer select-none whitespace-nowrap shrink-0 ${focusRingClass}`}
        >
          <User className="w-4 h-4 sm:hidden" aria-hidden="true" />
          <span className="hidden sm:inline">إنشاء حساب</span>
          <ArrowLeft className="hidden sm:inline w-4 h-4 ltr:rotate-180" aria-hidden="true" />
        </Link>
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate('/login')}
          className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-btn bg-[var(--bg-alt)] hover:bg-[var(--line)] text-[var(--ink)] font-semibold text-xs border border-[var(--line)] transition-colors cursor-pointer ${focusRingClass}`}
        >
          <User className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
          <span>تسجيل الدخول</span>
        </button>

        <button
          type="button"
          onClick={onStartLearn}
          aria-label="ابدأ التعلم الآن"
          className={`inline-flex items-center gap-1.5 px-2.5 sm:px-5 py-2 rounded-btn bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-[var(--bg)] font-bold text-xs shadow-xs transition-colors cursor-pointer shrink-0 ${focusRingClass}`}
        >
          <span className="hidden sm:inline">ابدأ التعلم الآن</span>
          <ArrowLeft className="w-3.5 h-3.5 ltr:rotate-180" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        ref={triggerRef}
        onClick={onToggleDropdown}
        onKeyDown={handleTriggerKeyDown}
        aria-expanded={userDropdownOpen}
        aria-haspopup="menu"
        aria-label="قائمة الحساب"
        className={`p-1 rounded-xl border border-[var(--line)] hover:border-[var(--primary)] bg-[var(--surface)] transition-colors cursor-pointer flex items-center gap-2 ${focusRingClass}`}
        title={user?.name}
      >
        <div className="w-8 h-8 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center text-xs font-bold font-mono">
          {user?.role === 'admin' ? 'أدمن' : user?.name ? user.name.charAt(0) : 'ط'}
        </div>
      </button>

      {userDropdownOpen && (
        <div
          role="menu"
          className="absolute end-0 mt-2.5 w-64 bg-[var(--surface)] rounded-panel shadow-2xl border border-[var(--line)] p-2 z-50 text-start font-body animate-fade-in"
          onClick={onCloseDropdown}
        >
          <div className="p-3 border-b border-[var(--line)] mb-1">
            <p className="text-xs font-bold text-[var(--ink)]">{user?.name}</p>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">{user?.email}</p>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              role="menuitem"
              ref={(el) => {
                menuItemRefs.current[0] = el;
              }}
              onClick={() => onNavigate('/dashboard')}
              onKeyDown={(e) => handleMenuKeyDown(e, 0)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <LayoutDashboard className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
              <span>لوحة التحكم</span>
            </button>
            <button
              type="button"
              role="menuitem"
              ref={(el) => {
                menuItemRefs.current[1] = el;
              }}
              onClick={() => onNavigate('/pricing')}
              onKeyDown={(e) => handleMenuKeyDown(e, 1)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <CreditCard className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
              <span>الاشتراكات والأسعار</span>
            </button>
            <button
              type="button"
              role="menuitem"
              ref={(el) => {
                menuItemRefs.current[2] = el;
              }}
              onClick={() => onNavigate('/settings')}
              onKeyDown={(e) => handleMenuKeyDown(e, 2)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              <span>الإعدادات</span>
            </button>
            <button
              type="button"
              role="menuitem"
              ref={(el) => {
                menuItemRefs.current[3] = el;
              }}
              onClick={onLogout}
              onKeyDown={(e) => handleMenuKeyDown(e, 3)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
