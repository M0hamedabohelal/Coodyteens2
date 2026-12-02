'use client';

import React from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { PricingItem } from '@/features/billing/data/pricingPlans';

interface CheckoutSuccessViewProps {
  successMessage: string;
  selectedItems: PricingItem[];
  onClose: () => void;
  onNavigate?: (path: string) => void;
}

export const CheckoutSuccessView: React.FC<CheckoutSuccessViewProps> = ({
  successMessage,
  selectedItems,
  onClose,
  onNavigate,
}) => (
  <div className="text-center py-6 space-y-4 animate-fade-in">
    <div className="w-16 h-16 rounded-full bg-success/10 dark:bg-success/15 text-success flex items-center justify-center mx-auto shadow-sm">
      <CheckCircle2 className="w-9 h-9" />
    </div>
    <div className="space-y-1.5">
      <h4 className="text-xl font-extrabold text-[var(--ink)]">مبروك! تم تفعيل اشتراكك بنجاح</h4>
      <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-md mx-auto leading-relaxed">
        {successMessage}
      </p>
    </div>

    <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
      <button
        type="button"
        onClick={() => {
          onClose();
          if (onNavigate) {
            onNavigate(selectedItems[0]?.category === 'practical' ? '/programming' : '/curriculum');
          }
        }}
        className="px-6 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
      >
        <span>الانتقال للمنهج الدراسي</span>
        <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
      </button>
      <button
        type="button"
        onClick={() => {
          onClose();
          if (onNavigate) onNavigate('/dashboard');
        }}
        className="px-5 py-2.5 rounded-xl bg-[var(--bg-alt)] text-[var(--ink)] hover:bg-[var(--line)] font-bold text-xs sm:text-sm transition-colors cursor-pointer"
      >
        لوحة التحكم
      </button>
    </div>
  </div>
);
