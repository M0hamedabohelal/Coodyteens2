'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth';
import { ShieldCheck, LogIn, Loader2 } from 'lucide-react';
import { Button } from '@/shared/ui/forms/Button';

export function FullPageSkeleton() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-[var(--ink-muted)]">
      <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)] mb-3" />
      <p className="text-xs font-medium">جاري التحقق من الجلسة...</p>
    </div>
  );
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isReady } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isReady && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || '/dashboard')}`);
    }
  }, [isReady, user, pathname, router]);

  if (!isReady) {
    return <FullPageSkeleton />;
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="w-full max-w-md text-center p-8 bg-[var(--surface)] rounded-card border border-[var(--line)] shadow-xs space-y-4 font-body">
          <div className="w-14 h-14 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto">
            <LogIn className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold font-heading text-[var(--ink)]">
            يرجى تسجيل الدخول أولاً
          </h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            هذه الصفحة مخصصة للطلاب المسجلين. يرجى تسجيل الدخول للمتابعة.
          </p>
          <Button
            variant="primary"
            fullWidth
            onClick={() =>
              router.push(`/login?next=${encodeURIComponent(pathname || '/dashboard')}`)
            }
          >
            الانتقال لتسجيل الدخول
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, isReady } = useAuth();
  const router = useRouter();

  if (!isReady) {
    return <FullPageSkeleton />;
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="w-full max-w-md text-center p-8 bg-[var(--surface)] rounded-card border border-[var(--line)] shadow-xs space-y-4 font-body">
          <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold font-heading text-[var(--ink)]">صلاحية الدخول مقيدة</h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            هذه اللوحة مخصصة للمشرفين الأكاديميين فقط. يرجى تسجيل الدخول بحساب المشرف.
          </p>
          <Button variant="primary" fullWidth onClick={() => router.push('/login?next=/admin')}>
            تسجيل دخول المشرف
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
