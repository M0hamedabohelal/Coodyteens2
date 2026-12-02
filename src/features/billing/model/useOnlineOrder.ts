'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/client/api';

export type OnlinePaymentProvider = 'paymob' | 'fawry';

/** Plans the checkout can bill. Mirrors the server OrderPlan (kept local so
 * client code never imports from `@/lib/server`). */
export type OnlineOrderPlan = 'unit' | 'term' | 'term-1' | 'term-2' | 'bundle';

export interface OnlineGatewayReadiness {
  paymobEnabled: boolean;
  fawryEnabled: boolean;
  anyOnlineGatewayEnabled: boolean;
}

export interface CreatedPaymentOrder {
  id: string;
  provider: OnlinePaymentProvider;
  plan: OnlineOrderPlan;
  amountPiasters: number;
  status: string;
  expiresAt?: number;
  reused?: boolean;
  /** Hosted Paymob payment URL returned with the order, if any. */
  paymentUrl?: string;
  /** Fawry reference number returned with the order, if any. */
  paymentReference?: string;
}

export function useOnlineOrder(isOpen: boolean) {
  const [gatewayReadiness, setGatewayReadiness] = useState<OnlineGatewayReadiness | null>(null);
  const [provider, setProvider] = useState<OnlinePaymentProvider>('paymob');
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedPaymentOrder | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setOrderError(null);
    setCreatedOrder(null);

    apiFetch('/api/payments/orders', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as OnlineGatewayReadiness;
      })
      .then((data) => {
        if (cancelled || !data) return;
        setGatewayReadiness(data);
        if (!data.paymobEnabled && data.fawryEnabled) {
          setProvider('fawry');
        } else if (data.paymobEnabled) {
          setProvider('paymob');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGatewayReadiness({
            paymobEnabled: false,
            fawryEnabled: false,
            anyOnlineGatewayEnabled: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const createOrder = useCallback(
    async (options: { plan: OnlineOrderPlan; unitIds: string[] }) => {
      setOrderError(null);
      setOrderLoading(true);
      try {
        const res = await apiFetch('/api/payments/orders', {
          method: 'POST',
          body: {
            provider,
            plan: options.plan,
            unitIds: options.plan === 'unit' ? options.unitIds : [],
          },
        });
        const data = (await res.json().catch(() => ({}))) as {
          order?: CreatedPaymentOrder;
          paymentUrl?: string;
          paymentReference?: string;
          message?: string;
        };
        if (!res.ok || !data.order) {
          setOrderError(data.message || 'تعذر إنشاء طلب الدفع الإلكتروني. يرجى المحاولة مرة أخرى.');
          return null;
        }
        setCreatedOrder({
          ...data.order,
          paymentUrl: typeof data.paymentUrl === 'string' ? data.paymentUrl : undefined,
          paymentReference:
            typeof data.paymentReference === 'string' ? data.paymentReference : undefined,
        });
        return data.order;
      } catch {
        setOrderError('تعذر الاتصال بالخادم لإنشاء طلب الدفع.');
        return null;
      } finally {
        setOrderLoading(false);
      }
    },
    [provider],
  );

  const resetOrderState = useCallback(() => {
    setOrderError(null);
    setCreatedOrder(null);
  }, []);

  return {
    gatewayReadiness,
    provider,
    setProvider,
    orderLoading,
    orderError,
    createdOrder,
    createOrder,
    resetOrderState,
  };
}
