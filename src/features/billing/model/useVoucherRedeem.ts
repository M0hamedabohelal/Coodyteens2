'use client';

import { useState, type FormEvent } from 'react';
import confetti from 'canvas-confetti';
import { apiFetch } from '@/lib/client/api';
import { useNotifications } from '@/shared/context';
import { useAuth } from '@/features/auth';
import { useOptionalProgress } from '@/features/progress';
import type { PricingItem } from '@/features/billing/data/pricingPlans';

interface UseVoucherRedeemArgs {
  selectedPlan: 'unit' | 'term';
  selectedItems: PricingItem[];
  selectedUnits: string[];
  currentPlanTitle: string;
  onSuccess?: (planTitle: string) => void;
}

/**
 * Voucher/centre-code redemption for the checkout modal, extracted from
 * useCheckoutModal so that hook stays within the 300-line cap.
 * Owns the voucher form state and the success state it sets; the caller
 * resets it via resetVoucherState when the modal reopens.
 */
export function useVoucherRedeem({
  selectedPlan,
  selectedItems,
  selectedUnits,
  currentPlanTitle,
  onSuccess,
}: UseVoucherRedeemArgs) {
  const { updateUser, refreshSession } = useAuth();
  const { addNotification } = useNotifications();
  const progressCtx = useOptionalProgress();
  const refreshProgress = progressCtx?.refreshProgress;

  const [voucherCode, setVoucherCode] = useState('');
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const resetVoucherState = () => {
    setVoucherCode('');
    setVoucherError(null);
    setIsSuccess(false);
  };

  const handleVoucherRedeem = async (e: FormEvent) => {
    e.preventDefault();
    setVoucherError(null);

    const cleanCode = voucherCode.trim().toUpperCase();
    if (!cleanCode) {
      setVoucherError('يرجى كتابة كود الشحن أو كود السنتر.');
      return;
    }
    if (cleanCode.length < 5) {
      setVoucherError('كود الشحن المدخل غير مكتمل (يجب أن يكون 5 خانات على الأقل).');
      return;
    }

    setVoucherLoading(true);
    try {
      const res = await apiFetch('/api/subscription', {
        method: 'POST',
        body: {
          action: 'redeem',
          code: cleanCode,
          plan: selectedPlan,
          unitId: selectedItems[0]?.id,
          unitIds: selectedUnits,
        },
      });
      const data = await res.json();
      setVoucherLoading(false);

      if (!res.ok) {
        setVoucherError(data.message || 'كود الشحن المدخل غير صالح أو منتهي الصلاحية.');
        return;
      }

      if (data.user) {
        updateUser(data.user);
      }

      setSuccessMessage(
        `تم التحقق بنجاح من الكود الأكاديمي (${cleanCode})! تم تفعيل "${currentPlanTitle}" لحسابك.`,
      );
      setIsSuccess(true);
      void refreshSession()
        .then(() => refreshProgress?.())
        .catch(() => {});

      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch {
        // ignore
      }

      addNotification({
        title: 'تم تفعيل الاشتراك بنجاح!',
        message: `تم تفعيل ${currentPlanTitle} لحسابك بواسطة كود الشحن. جميع المواد والميزات متاحة الآن.`,
        type: 'achievement',
        link: selectedItems[0]?.category === 'practical' ? '/programming' : '/curriculum',
      });

      if (onSuccess) onSuccess(currentPlanTitle);
    } catch {
      setVoucherLoading(false);
      setVoucherError('تعذر الاتصال بالخادم للتحقق من الكود. يرجى المحاولة مرة أخرى.');
    }
  };

  return {
    voucherCode,
    setVoucherCode,
    voucherLoading,
    voucherError,
    isSuccess,
    successMessage,
    resetVoucherState,
    handleVoucherRedeem,
  };
}
