'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth';

export interface PricingCheckoutConfig {
  initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
  initialUnitIds?: string[];
  gradeId?: string;
  customTitle?: string;
  customPrice?: number;
}

/**
 * Page-level checkout-modal state for the pricing page: whether the modal
 * is open and which plan it was opened for, plus the auth guard (wait for
 * session hydration, redirect guests to signup). Replaces the two
 * scattered useState calls + handleOpenCheckout in PricingPage.
 */
export function usePricingCheckout() {
  const router = useRouter();
  const { isAuthenticated, isReady } = useAuth();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState<PricingCheckoutConfig>({});

  const openCheckout = useCallback(
    (config: PricingCheckoutConfig) => {
      // Wait for session hydration before deciding whether to open checkout
      // or redirect to signup.
      if (!isReady) return;
      if (!isAuthenticated) {
        router.push(`/signup?next=/pricing`);
        return;
      }
      setModalConfig(config);
      setCheckoutOpen(true);
    },
    [isReady, isAuthenticated, router],
  );

  const closeCheckout = useCallback(() => setCheckoutOpen(false), []);

  return { checkoutOpen, modalConfig, openCheckout, closeCheckout };
}
