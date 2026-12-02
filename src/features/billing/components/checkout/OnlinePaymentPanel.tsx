'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, CreditCard, RefreshCw } from 'lucide-react';
import type {
  CreatedPaymentOrder,
  OnlineGatewayReadiness,
  OnlinePaymentProvider,
} from '@/features/billing/model/useOnlineOrder';

interface OnlinePaymentPanelProps {
  gatewayReadiness: OnlineGatewayReadiness | null;
  provider: OnlinePaymentProvider;
  onSelectProvider: (provider: OnlinePaymentProvider) => void;
  orderLoading: boolean;
  orderError: string | null;
  createdOrder: CreatedPaymentOrder | null;
  currentPrice: number;
  onCreateOrder: () => void;
  onResetOrder: () => void;
  onRefreshSubscription: () => void;
  onSwitchToTab: (tab: 'instapay' | 'code') => void;
}

export const OnlinePaymentPanel: React.FC<OnlinePaymentPanelProps> = ({
  gatewayReadiness,
  provider,
  onSelectProvider,
  orderLoading,
  orderError,
  createdOrder,
  currentPrice,
  onCreateOrder,
  onResetOrder,
  onRefreshSubscription,
  onSwitchToTab,
}) => {
  if (createdOrder) {
    return (
      <div className="space-y-3 animate-fade-in p-4 bg-[var(--surface)] rounded-lg border border-[var(--line)] text-start">
        <div className="flex items-center gap-2 text-[var(--success)] font-bold text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>تم إنشاء طلب الدفع بنجاح</span>
        </div>
        <div className="p-3 rounded-lg bg-[var(--bg-alt)] border border-[var(--line)] space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--ink-muted)]">المرجع (Order ID):</span>
            <span className="font-mono font-bold text-[var(--ink)]">{createdOrder.id}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--ink-muted)]">المبلغ المعتمد:</span>
            <span className="font-bold text-[var(--primary)]">
              {createdOrder.amountPiasters / 100} ج.م
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--ink-muted)]">البوابة:</span>
            <span className="font-bold text-[var(--ink)]">
              {createdOrder.provider === 'paymob' ? 'Paymob (بطاقة بنكية)' : 'Fawry (فوري)'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--ink-muted)]">الحالة:</span>
            <span className="font-mono text-[var(--gold-ink)]">{createdOrder.status}</span>
          </div>
          {createdOrder.paymentReference && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--ink-muted)]">مرجع الدفع (Fawry):</span>
              <span className="font-mono font-bold text-[var(--ink)]">
                {createdOrder.paymentReference}
              </span>
            </div>
          )}
          {createdOrder.expiresAt && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--ink-muted)]">ينتهي الطلب في:</span>
              <span className="font-bold text-[var(--ink)]">
                {new Date(createdOrder.expiresAt).toLocaleString('ar-EG')}
              </span>
            </div>
          )}
        </div>
        {createdOrder.paymentUrl ? (
          <a
            href={createdOrder.paymentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-btn bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-[var(--bg)] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>ادفع الآن</span>
          </a>
        ) : createdOrder.paymentReference ? (
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            ادفع باستخدام مرجع Fawry أعلاه من أي منفذ فوري أو عبر تطبيق Fawry، ثم اضغط «تحديث
            حالة الاشتراك» بعد إتمام الدفع.
          </p>
        ) : (
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            لم يصل رابط الدفع بعد. أعد المحاولة بإنشاء طلب جديد.
          </p>
        )}
        <div className="flex flex-col sm:flex-row items-center gap-2 pt-1 text-xs">
          <button
            type="button"
            onClick={onRefreshSubscription}
            className="w-full sm:flex-1 py-2 px-3 rounded-lg bg-[var(--primary)] text-white dark:text-[var(--bg)] font-bold hover:bg-[var(--primary-hover)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تحديث حالة الاشتراك</span>
          </button>
          <button
            type="button"
            onClick={onResetOrder}
            className="w-full sm:w-auto py-2 px-3 rounded-lg bg-[var(--bg-alt)] text-[var(--ink)] border border-[var(--line)] font-bold hover:opacity-90 transition-colors cursor-pointer"
          >
            طلب جديد
          </button>
        </div>
      </div>
    );
  }

  if (!gatewayReadiness?.anyOnlineGatewayEnabled) {
    return (
      <div className="space-y-3 animate-fade-in text-center p-5 bg-[var(--surface)] rounded-lg border border-[var(--line)]">
        <div className="w-10 h-10 rounded-full bg-[var(--gold)]/10 text-[var(--gold-ink)] flex items-center justify-center mx-auto">
          <CreditCard className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-bold text-[var(--ink)]">
          بوابات الدفع الإلكتروني (قيد الربط والتجهيز)
        </h4>
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed max-w-md mx-auto">
          بوابات فوري وPaymob غير مفعلة على الخادم حالياً. يمكنك تفعيل اشتراكك فوراً عبر التحويل أو
          كود السنتر:
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1 text-xs">
          <button
            type="button"
            onClick={() => onSwitchToTab('instapay')}
            className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] font-bold hover:opacity-90 transition-colors cursor-pointer"
          >
            تحويل إنستاباي / محفظة
          </button>
          <button
            type="button"
            onClick={() => onSwitchToTab('code')}
            className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] font-bold hover:opacity-90 transition-colors cursor-pointer"
          >
            كود شحن السنتر
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-fade-in p-4 bg-[var(--surface)] rounded-lg border border-[var(--line)] text-start">
      <p className="text-xs font-bold text-[var(--ink)]">اختر بوابة الدفع الإلكتروني:</p>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <button
          type="button"
          disabled={!gatewayReadiness.paymobEnabled}
          onClick={() => onSelectProvider('paymob')}
          className={`p-2.5 rounded-lg border font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            provider === 'paymob'
              ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50 text-[var(--primary)]'
              : 'border-[var(--line)] bg-[var(--bg-alt)]/40 text-[var(--ink-muted)]'
          }`}
        >
          بطاقة بنكية (Paymob)
        </button>
        <button
          type="button"
          disabled={!gatewayReadiness.fawryEnabled}
          onClick={() => onSelectProvider('fawry')}
          className={`p-2.5 rounded-lg border font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            provider === 'fawry'
              ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50 text-[var(--primary)]'
              : 'border-[var(--line)] bg-[var(--bg-alt)]/40 text-[var(--ink-muted)]'
          }`}
        >
          فوري (Fawry)
        </button>
      </div>

      {orderError && (
        <div
          role="alert"
          className="flex items-center gap-1.5 p-2 rounded-lg bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{orderError}</span>
        </div>
      )}

      <button
        type="button"
        disabled={orderLoading}
        onClick={onCreateOrder}
        className="w-full py-2.5 px-4 rounded-btn bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-white dark:text-[var(--bg)] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
      >
        <CreditCard className="w-4 h-4" />
        <span>{orderLoading ? 'جارٍ إنشاء الطلب...' : `إنشاء طلب الدفع (${currentPrice} ج.م)`}</span>
      </button>
    </div>
  );
};
