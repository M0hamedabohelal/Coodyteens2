import React from 'react';
import { Check, Copy, Send } from 'lucide-react';

export interface WalletPaymentPanelProps {
  currentPrice: number;
  copiedType: string | null;
  onCopy: (text: string, type: string) => void;
  onWhatsAppConfirm: () => void;
}

/**
 * Vodafone Cash / wallet transfer panel of the checkout.
 * Extracted from PaymentMethodTabs to keep that file under the line cap.
 */
export const WalletPaymentPanel: React.FC<WalletPaymentPanelProps> = ({
  currentPrice,
  copiedType,
  onCopy,
  onWhatsAppConfirm,
}) => (
  <div className="space-y-3 animate-fade-in">
    <div className="flex items-center justify-between bg-[var(--surface)] p-3 rounded-lg border border-[var(--line)]">
      <div>
        <p className="text-xs text-[var(--ink-muted)]">
          رقم المحفظة الإلكترونية (فودافون كاش / أورنج / وي / اتصالات):
        </p>
        <p className="text-base sm:text-lg font-mono font-bold text-[var(--ink)] tracking-wider dir-ltr text-start mt-0.5">
          010 2345 6789
        </p>
      </div>
      <button
        type="button"
        onClick={() => onCopy('01023456789', 'wallet')}
        className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] hover:opacity-90 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
      >
        {copiedType === 'wallet' ? (
          <>
            <Check className="w-3.5 h-3.5 text-success" />
            <span>تم النسخ!</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>نسخ</span>
          </>
        )}
      </button>
    </div>

    <div className="space-y-1.5 text-xs text-[var(--ink-muted)] leading-relaxed ps-1">
      <p className="flex items-start gap-1.5">
        <span className="w-5 h-5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
          1
        </span>
        <span>
          حوّل مبلغ <strong className="text-[var(--ink)]">{currentPrice} ج.م</strong> إلى رقم
          المحفظة عبر خدمة تحويل الأموال.
        </span>
      </p>
      <p className="flex items-start gap-1.5">
        <span className="w-5 h-5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
          2
        </span>
        <span>التقط لقطة شاشة (Screenshot) لرسالة تأكيد التحويل.</span>
      </p>
      <p className="flex items-start gap-1.5">
        <span className="w-5 h-5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
          3
        </span>
        <span>اضغط على الزر بالأسفل لإرسال الإيصال على واتساب لتفعيل حسابك خلال 5 دقائق.</span>
      </p>
    </div>

    <button
      type="button"
      onClick={onWhatsAppConfirm}
      className="w-full py-2.5 px-4 rounded-xl bg-[#12B76A] hover:bg-[#0E9355] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
    >
      <Send className="w-4 h-4 rtl:rotate-180" />
      <span>إرسال إيصال التحويل عبر واتساب (تفعيل فوري)</span>
    </button>
  </div>
);
