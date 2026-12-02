'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth';
import { Button } from '@/shared/ui/forms/Button';
import { ThemeToggle } from '@/shell/layouts/navbar/ThemeToggle';
import {
  LayoutDashboard,
  BookOpen,
  Code2,
  FileCheck2,
  Users,
  GraduationCap,
  ArrowRight,
  LogOut,
  Menu,
  X,
  Wallet,
  Ticket,
  ShieldCheck,
} from 'lucide-react';

export type AdminTab =
  | 'overview'
  | 'access'
  | 'theoretical'
  | 'practical'
  | 'exams'
  | 'students'
  | 'vouchers'
  | 'pricing';

export const ADMIN_TAB_ROUTES: Record<AdminTab, string> = {
  overview: '/admin',
  access: '/admin/access',
  theoretical: '/admin/theoretical',
  practical: '/admin/practical',
  exams: '/admin/exams',
  students: '/admin/students',
  vouchers: '/admin/vouchers',
  pricing: '/admin/pricing',
};

export interface AdminLayoutProps {
  currentTab?: AdminTab;
  onTabChange?: (tab: AdminTab) => void;
  onExitToStudent?: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab: propTab,
  onTabChange: propOnTabChange,
  onExitToStudent: propOnExit,
  children,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Derive active tab from pathname if not explicitly provided
  let activeTab: AdminTab = 'overview';
  if (propTab) {
    activeTab = propTab;
  } else if (pathname?.includes('/admin/access')) {
    activeTab = 'access';
  } else if (pathname?.includes('/admin/theoretical')) {
    activeTab = 'theoretical';
  } else if (pathname?.includes('/admin/practical')) {
    activeTab = 'practical';
  } else if (pathname?.includes('/admin/exams')) {
    activeTab = 'exams';
  } else if (pathname?.includes('/admin/students')) {
    activeTab = 'students';
  } else if (pathname?.includes('/admin/vouchers')) {
    activeTab = 'vouchers';
  } else if (pathname?.includes('/admin/pricing')) {
    activeTab = 'pricing';
  }

  const handleTabClick = (tab: AdminTab) => {
    setSidebarOpen(false);
    if (propOnTabChange) {
      propOnTabChange(tab);
    } else {
      router.push(ADMIN_TAB_ROUTES[tab]);
    }
  };

  const handleExit = () => {
    if (propOnExit) {
      propOnExit();
    } else {
      router.push('/dashboard');
    }
  };

  const handleAdminLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    {
      id: 'overview' as AdminTab,
      label: 'لوحة المؤشرات العامة',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      id: 'access' as AdminTab,
      label: 'التحكم في القفل والفتح',
      icon: <ShieldCheck className="w-5 h-5" />,
    },
    {
      id: 'theoretical' as AdminTab,
      label: 'المنهج النظري (الوحدات والدروس)',
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      id: 'practical' as AdminTab,
      label: 'المسار العملي (اللغات والموضوعات)',
      icon: <Code2 className="w-5 h-5" />,
    },
    {
      id: 'exams' as AdminTab,
      label: 'بنك الأسئلة والامتحانات التراكمية',
      icon: <FileCheck2 className="w-5 h-5" />,
    },
    {
      id: 'students' as AdminTab,
      label: 'شؤون الطلاب وسجلات التقدم',
      icon: <Users className="w-5 h-5" />,
    },
    {
      id: 'vouchers' as AdminTab,
      label: 'أكواد الشحن والدفع',
      icon: <Ticket className="w-5 h-5" />,
    },
    { id: 'pricing' as AdminTab, label: 'أسعار الاشتراكات', icon: <Wallet className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body flex flex-col md:flex-row transition-colors duration-200">
      {/* Sidebar for Desktop */}
      <aside className="w-full md:w-72 bg-[var(--surface)] text-[var(--ink)] shrink-0 flex flex-col justify-between hidden md:flex border-l border-[var(--line)] min-h-screen shadow-xs">
        <div>
          {/* Logo & Portal Badge */}
          <div className="p-6 border-b border-[var(--line)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center shadow-xs">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold font-heading text-[var(--ink)] leading-tight">
                  بوابة إدارة المناهج
                </h2>
                <span className="text-xs text-[var(--primary)] font-semibold">
                  نظام التحكم الأكاديمي
                </span>
              </div>
            </div>
            <ThemeToggle />
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors text-start cursor-pointer ${
                    isActive
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                  }`}
                >
                  <span className={isActive ? 'text-[var(--primary)]' : 'text-[var(--ink-muted)]'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Exit to Student view */}
        <div className="p-4 border-t border-[var(--line)] space-y-2">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            icon={<ArrowRight className="w-4 h-4 rtl:rotate-0" />}
            onClick={handleExit}
          >
            العودة لواجهة الطالب
          </Button>

          <div className="p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] flex items-center justify-between text-xs">
            <div className="truncate">
              <p className="font-bold text-[var(--ink)] truncate">{user?.name || 'المشرف العام'}</p>
              <p className="text-xs text-[var(--ink-muted)]">صلاحيات إدارة كاملة</p>
            </div>
            <button
              onClick={handleAdminLogout}
              className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--danger)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="md:hidden bg-[var(--surface)] text-[var(--ink)] border-b border-[var(--line)] p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-bold text-sm font-heading">لوحة الإدارة</span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={handleExit} className="text-xs py-1 px-2.5">
            واجهة الطالب
          </Button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--ink-muted)]"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="md:hidden bg-[var(--surface)] border-b border-[var(--line)] p-4 space-y-2 shadow-lg">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-start ${
                  isActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">{children}</main>
    </div>
  );
};

export default AdminLayout;
