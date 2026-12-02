import React from 'react';
import { JetBrains_Mono } from 'next/font/google';
import { AuthenticatedAppProviders } from '@/shell/providers';
import { AppShell } from '@/shell/layouts/AppShell';

const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={fontMono.variable}>
      <AuthenticatedAppProviders>
        <AppShell showFooter={true}>{children}</AppShell>
      </AuthenticatedAppProviders>
    </div>
  );
}
