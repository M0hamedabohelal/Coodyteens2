'use client';

import { ReactNode } from 'react';
import { ThemeProvider, NotificationProvider } from '@/shared/context';
import { AuthProvider } from '@/features/auth';
import { PricingProvider } from '@/features/billing/model/PricingContext';
import { CurriculumProvider } from '@/features/curriculum';
import { ProgressProvider } from '@/features/progress';
import { ErrorBoundary } from '@/shared/ui/feedback/ErrorBoundary';

/**
 * Global providers mounted in the root layout (`src/app/layout.tsx`) on
 * EVERY route, marketing pages included: error boundary, theme, auth,
 * notifications, and pricing. Deliberately free of curriculum/progress
 * state — see `AuthenticatedAppProviders` below.
 */
export function RootProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <PricingProvider>{children}</PricingProvider>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

/**
 * App-only providers, mounted ONLY in the authenticated app layout
 * (`src/app/(app)/layout.tsx`) — never in the root layout.
 *
 * WHY THE TWO TREES STAY SEPARATE (do not collapse into one):
 * `CurriculumProvider` / `ProgressProvider` load the full curriculum and
 * the student's server-verified progress state. Marketing and pricing
 * pages must not pay that cost or depend on that state, so they render
 * under `RootProviders` alone. Collapsing the trees would force every
 * marketing visitor to load curriculum/progress state, and would break
 * the test asserting `RootProviders` renders without `CurriculumProvider`
 * (`src/__tests__/design-improvements.test.tsx`).
 * The name says the scope: authenticated app routes only.
 */
export function AuthenticatedAppProviders({ children }: { children: ReactNode }) {
  return (
    <CurriculumProvider>
      <ProgressProvider>{children}</ProgressProvider>
    </CurriculumProvider>
  );
}

export default RootProviders;
