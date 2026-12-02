'use client';

import React, { useEffect, useId, useRef } from 'react';
import { CreditCard, ShieldCheck, X } from 'lucide-react';
import { useCheckoutModal } from '@/features/billing/model/useCheckoutModal';
import { CheckoutSuccessView } from '@/features/billing/components/checkout/CheckoutSuccessView';
import { PlanSelector } from '@/features/billing/components/checkout/PlanSelector';
import { PaymentMethodTabs } from '@/features/billing/components/checkout/PaymentMethodTabs';

export interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
  initialUnitId?: string;
  initialUnitIds?: string[];
  gradeId?: string;
  customTitle?: string;
  customPrice?: number;
  onSuccess?: (planTitle: string) => void;
  onNavigate?: (path: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  initialPlan = 'term',
  initialUnitId = 'unit-1',
  initialUnitIds,
  gradeId,
  customTitle,
  customPrice,
  onSuccess,
  onNavigate,
}) => {
  const checkout = useCheckoutModal({
    isOpen,
    initialPlan,
    initialUnitId,
    initialUnitIds,
    gradeId,
    customTitle,
    customPrice,
    onSuccess,
  });

  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-center">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className="w-full max-w-xl transform overflow-hidden rounded-card bg-[var(--surface)] text-start align-middle shadow-2xl transition-all border border-[var(--line)] animate-fade-in relative text-[var(--ink)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-5 border-b border-[var(--line)] bg-[var(--bg-alt)]/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id={titleId}
                  className="text-base sm:text-lg font-bold font-heading text-[var(--ink)] leading-tight"
                >
                  إتمام الاشتراك وتأكيد الدفع
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  طرق دفع سهلة مع تفعيل الحساب بعد مراجعة المشرف أو عبر كود السنتر
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {checkout.isSuccess ? (
              <CheckoutSuccessView
                successMessage={checkout.successMessage}
                selectedItems={checkout.selectedItems}
                onClose={onClose}
                onNavigate={onNavigate}
              />
            ) : (
              <>
                <PlanSelector
                  selectedPlan={checkout.selectedPlan}
                  onSelectPlan={checkout.setSelectedPlan}
                  initialPlan={initialPlan}
                  gradePricing={checkout.gradePricing}
                  planInfoPrice={checkout.planInfo.price}
                  selectedItems={checkout.selectedItems}
                  unitTotal={checkout.unitTotal}
                  selectedUnits={checkout.selectedUnits}
                  onToggleUnit={checkout.toggleUnit}
                  activeGradeId={checkout.activeGradeId}
                  activeSemester={checkout.activeSemester}
                  accessPolicy={checkout.accessPolicy}
                  programmingItems={checkout.programmingItems}
                  programmingTracks={checkout.programming.tracks}
                />

                <PaymentMethodTabs
                  activeTab={checkout.activeTab}
                  onSelectTab={checkout.setActiveTab}
                  currentPrice={checkout.currentPrice}
                  copiedType={checkout.copiedType}
                  onCopy={checkout.copyToClipboard}
                  onWhatsAppConfirm={checkout.handleWhatsAppConfirm}
                  voucherCode={checkout.voucherCode}
                  onChangeVoucherCode={checkout.setVoucherCode}
                  voucherLoading={checkout.voucherLoading}
                  voucherError={checkout.voucherError}
                  onRedeemVoucher={checkout.handleVoucherRedeem}
                  onlineOrder={checkout.onlineOrder}
                  onCreateOnlineOrder={checkout.handleCreateOnlineOrder}
                  onRefreshSubscription={checkout.handleRefreshAfterOrder}
                />

                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] pt-1">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
                    ضمان استرداد كامل خلال 48 ساعة في حال عدم الرضا
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="hover:underline cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
