// @vitest-environment jsdom
import {
  PaymentMethodTabs,
  type PaymentTab,
} from '@/features/billing/components/checkout/PaymentMethodTabs';
import type { useOnlineOrder } from '@/features/billing/model/useOnlineOrder';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

function renderTabs(overrides: { activeTab?: PaymentTab; copiedType?: string | null } = {}) {
  const onCopy = vi.fn();
  const onWhatsAppConfirm = vi.fn();
  const onSelectTab = vi.fn();
  const onlineOrder = {
    gatewayReadiness: { anyOnlineGatewayEnabled: true },
  } as unknown as ReturnType<typeof useOnlineOrder>;

  render(
    <PaymentMethodTabs
      activeTab={overrides.activeTab ?? 'wallets'}
      onSelectTab={onSelectTab}
      currentPrice={250}
      copiedType={overrides.copiedType ?? null}
      onCopy={onCopy}
      onWhatsAppConfirm={onWhatsAppConfirm}
      voucherCode=""
      onChangeVoucherCode={vi.fn()}
      voucherLoading={false}
      voucherError={null}
      onRedeemVoucher={vi.fn()}
      onlineOrder={onlineOrder}
      onCreateOnlineOrder={vi.fn()}
      onRefreshSubscription={vi.fn()}
    />,
  );
  return { onCopy, onWhatsAppConfirm, onSelectTab };
}

describe('PaymentMethodTabs (checkout steps)', () => {
  it('shows the wallet number and the required amount on the wallets tab', () => {
    renderTabs();

    expect(screen.getByText('010 2345 6789')).toBeTruthy();
    // Required amount appears in the header and in the wallet instructions.
    expect(screen.getAllByText(/250/).length).toBeGreaterThan(0);
  });

  it('copies the wallet number when the copy button is clicked', () => {
    const { onCopy } = renderTabs();

    fireEvent.click(screen.getByRole('button', { name: 'نسخ' }));
    expect(onCopy).toHaveBeenCalledWith('01023456789', 'wallet');
  });

  it('shows the copied state when copiedType is wallet', () => {
    renderTabs({ copiedType: 'wallet' });

    expect(screen.getByRole('button', { name: 'تم النسخ!' })).toBeTruthy();
  });

  it('sends the receipt on WhatsApp when the confirm button is clicked', () => {
    const { onWhatsAppConfirm } = renderTabs();

    fireEvent.click(
      screen.getByRole('button', { name: 'إرسال إيصال التحويل عبر واتساب (تفعيل فوري)' }),
    );
    expect(onWhatsAppConfirm).toHaveBeenCalledTimes(1);
  });

  it('switching to the Instapay tab calls onSelectTab', () => {
    const { onSelectTab } = renderTabs();

    fireEvent.click(screen.getByRole('button', { name: 'إنستاباي' }));
    expect(onSelectTab).toHaveBeenCalledWith('instapay');
  });
});
