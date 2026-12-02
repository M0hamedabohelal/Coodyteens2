'use client';

import React, { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Navbar } from './navbar/Navbar';
import { Footer } from './Footer';

export interface AppShellProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  children: ReactNode;
  showFooter?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentPath: propCurrentPath,
  onNavigate: propOnNavigate,
  children,
  showFooter = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  const currentPath = propCurrentPath ?? pathname ?? '/';
  const handleNavigate = propOnNavigate ?? ((path: string) => router.push(path));

  // The admin dashboard has its own full-height layout — the marketing footer stays out.
  const isAdminArea = pathname?.startsWith('/admin') ?? false;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-transparent text-[var(--ink)] font-body transition-colors duration-200">
      {/* The admin dashboard has its own sidebar + header; the student
          Navbar would duplicate navigation on /admin/* routes. */}
      {!isAdminArea && <Navbar currentPath={currentPath} onNavigate={handleNavigate} />}
      <main className="flex-1">{children}</main>
      {showFooter && !isAdminArea && <Footer onNavigate={handleNavigate} />}
    </div>
  );
};

export default AppShell;
