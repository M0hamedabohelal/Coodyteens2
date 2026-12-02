'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/features/auth';
import { ThemeToggle } from './ThemeToggle';
import { NotificationPopover } from './NotificationPopover';
import { NavMobileDrawer } from './NavMobileDrawer';
import { NavbarDesktopNav } from './NavbarDesktopNav';
import { NavbarUserControls } from './NavbarUserControls';
import { AUTH_NAV_ITEMS, PUBLIC_NAV_ITEMS } from './navConfig';

export interface NavbarProps {
  variant?: 'app' | 'marketing';
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  variant = 'app',
  currentPath: propCurrentPath,
  onNavigate: propOnNavigate,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const currentPath = propCurrentPath ?? pathname ?? '/';
  const handleNavigate = propOnNavigate ?? ((path: string) => router.push(path));

  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState('');

  useEffect(() => {
    if (variant !== 'marketing') return;
    const syncHash = () => setActiveHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname, variant]);

  useEffect(() => {
    if (variant !== 'marketing') return;
    const handleScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [variant]);

  useEffect(() => {
    if (!mobileMenuOpen && !userDropdownOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, userDropdownOpen]);

  const handleLinkClick = (path: string) => {
    handleNavigate(path);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    handleNavigate('/');
  };

  const isMarketing = variant === 'marketing';
  const isLandingPage = currentPath === '/' || currentPath === '' || currentPath === '/landing';
  const showPublicNav = !isAuthenticated || isLandingPage;
  const desktopNavItems = showPublicNav ? PUBLIC_NAV_ITEMS : AUTH_NAV_ITEMS;
  const isAdminActive = currentPath === '/admin' || currentPath.startsWith('/admin/');

  const headerClass = isMarketing
    ? `sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--surface)]/95 dark:bg-[#0E1713]/95 backdrop-blur-md border-b border-[var(--line)] shadow-xs'
          : 'bg-[var(--surface)]/85 dark:bg-[#0E1713]/85 backdrop-blur-sm border-b border-[var(--line)]/60'
      }`
    : 'sticky top-0 z-40 bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--line)] shadow-xs transition-colors duration-200';

  const brandBadge = (
    <>
      <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 border-amber-400/80 shadow-sm group-hover:scale-105 transition-all duration-300 flex items-center justify-center overflow-hidden shrink-0 bg-[var(--gold)]/10 dark:bg-[var(--surface)]">
        <Image
          src="/logo-mascot-characters-v2.webp"
          alt="شعار CodyTeens"
          width={44}
          height={44}
          className="w-full h-full object-contain p-0.5"
        />
      </div>
      <div className="text-start">
        <span className="text-base sm:text-xl lg:text-2xl font-bold text-[var(--ink)] tracking-tight font-heading group-hover:text-[var(--primary)] transition-colors leading-none block">
          CodyTeens
        </span>
        <span className="text-[11px] sm:text-xs font-semibold text-[var(--gold-ink)] block mt-1 leading-none">
          منصة المتفوق
        </span>
      </div>
    </>
  );

  return (
    <header className={headerClass}>
      <div className="max-w-[1200px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16 sm:h-[72px]">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 me-1 sm:me-4 lg:me-8">
            {isMarketing ? (
              <Link
                href="/"
                className="flex items-center gap-2 sm:gap-2.5 group select-none shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-xl p-0.5"
                title="CodyTeens - منصة المتفوق"
              >
                {brandBadge}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => handleLinkClick('/')}
                className="flex items-center gap-2 sm:gap-3 text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-xl p-0.5 group cursor-pointer select-none"
                title="CodyTeens - منصة المتفوق"
              >
                {brandBadge}
              </button>
            )}
          </div>

          <NavbarDesktopNav
            isMarketing={isMarketing}
            pathname={pathname}
            activeHash={activeHash}
            currentPath={currentPath}
            desktopNavItems={desktopNavItems}
            showPublicNav={showPublicNav}
            isAdmin={isAdmin}
            isAdminActive={isAdminActive}
            onSelectHash={setActiveHash}
            onNavigate={handleLinkClick}
          />

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <ThemeToggle />
            {!isMarketing && <NotificationPopover onNavigate={handleLinkClick} />}

            <NavbarUserControls
              isMarketing={isMarketing}
              isAuthenticated={isAuthenticated}
              user={user}
              userDropdownOpen={userDropdownOpen}
              onToggleDropdown={() => setUserDropdownOpen(!userDropdownOpen)}
              onCloseDropdown={() => setUserDropdownOpen(false)}
              onNavigate={handleLinkClick}
              onLogout={handleLogout}
              onStartLearn={() => {
                setMobileMenuOpen(false);
                handleNavigate(isAuthenticated ? '/dashboard' : '/login');
              }}
            />

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'القائمة'}
              className={`p-2 rounded-xl lg:hidden border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                mobileMenuOpen
                  ? 'bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/30 shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--bg-alt)] border-[var(--line)]'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && isMarketing && (
          <NavMobileDrawer
            variant="marketing"
            pathname={pathname}
            activeHash={activeHash}
            isAuthenticated={isAuthenticated}
            onSelectHash={setActiveHash}
            onClose={() => setMobileMenuOpen(false)}
          />
        )}
      </div>

      {mobileMenuOpen && !isMarketing && (
        <NavMobileDrawer
          variant="app"
          currentPath={currentPath}
          navItems={desktopNavItems}
          showPublicNav={showPublicNav}
          isAdmin={isAdmin}
          isAdminActive={isAdminActive}
          onNavigate={handleLinkClick}
          onLogout={handleLogout}
        />
      )}
    </header>
  );
};

export default Navbar;
