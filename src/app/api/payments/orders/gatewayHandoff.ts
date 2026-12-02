import { NextResponse } from 'next/server';
import type { PaymentProvider } from '@/lib/server/payments/providers';
import {
  setPaymentOrderGatewayRefs,
  type PaymentOrderRecord,
} from '@/lib/server/payments/orders';
import {
  createFawryCharge,
  createPaymobPayment,
} from '@/lib/server/payments/gatewayClient';

function orderSummary(order: PaymentOrderRecord, reused: boolean) {
  return {
    id: order.id,
    provider: order.provider,
    plan: order.plan,
    amountPiasters: order.amount_piasters,
    status: order.status,
    expiresAt: order.expires_at ?? undefined,
    reused,
  };
}

/**
 * Hands a created (or re-opened) pending order to the chosen gateway and
 * returns the 201 response carrying the Paymob payment URL or the Fawry
 * charge reference. A re-opened Fawry checkout returns the stored charge
 * reference instead of creating a duplicate charge (1.4).
 */
export async function handOffToGateway(options: {
  provider: PaymentProvider;
  order: PaymentOrderRecord;
  reused: boolean;
  customer: { id: string; email: string; name: string };
}): Promise<NextResponse> {
  const { provider, order, reused, customer: dbUser } = options;

if (provider === 'paymob') {
  const apiKey = process.env.PAYMOB_API_KEY?.trim();
  const integrationId = process.env.PAYMOB_INTEGRATION_ID?.trim();
  const iframeId = process.env.PAYMOB_IFRAME_ID?.trim();
  if (!apiKey || !integrationId || !iframeId) {
    return NextResponse.json(
      {
        error: 'gateway_not_configured',
        message: 'بوابة Paymob غير مكتملة الإعدادات على الخادم.',
        orderId: order.id,
      },
      { status: 501 },
    );
  }
  // A re-opened checkout for the same still-pending order returns the
  // payment URL created the first time instead of creating a second
  // Paymob payment for the same local order (E3) — same as the Fawry
  // charge-reuse below.
  if (reused && order.gateway_payment_url) {
    return NextResponse.json(
      {
        success: true,
        order: orderSummary(order, reused),
        paymentUrl: order.gateway_payment_url,
        provider: 'paymob',
      },
      { status: 201 },
    );
  }
  const handoff = await createPaymobPayment({
    apiKey,
    integrationId,
    iframeId,
    amountCents: order.amount_piasters,
    merchantOrderId: order.id,
    customerEmail: dbUser.email,
    customerName: dbUser.name,
  });
  if (!handoff.ok || !handoff.paymentUrl) {
    return NextResponse.json(
      {
        error: 'gateway_error',
        message: 'تعذر إنشاء رابط الدفع لدى Paymob. الطلب محفوظ كمعلّق ويمكن إعادة المحاولة.',
        orderId: order.id,
        gatewayError: handoff.error,
      },
      { status: 502 },
    );
  }
  // Keep the Paymob-side order id and the hosted payment URL on the
  // local order so the payment-keys request, later reconciliation, and
  // any re-opened checkout can match/reuse them.
  if (typeof handoff.paymobOrderId === 'number' || handoff.paymentUrl) {
    setPaymentOrderGatewayRefs(order.id, {
      paymobOrderId:
        typeof handoff.paymobOrderId === 'number' ? handoff.paymobOrderId : undefined,
      gatewayPaymentUrl: handoff.paymentUrl ?? undefined,
    });
  }
  return NextResponse.json(
    {
      success: true,
      order: orderSummary(order, reused),
      paymentUrl: handoff.paymentUrl,
      provider: 'paymob',
    },
    { status: 201 },
  );
}

const merchantCode = process.env.FAWRY_MERCHANT_CODE?.trim();
const securityKey = process.env.FAWRY_SECURITY_KEY?.trim();
if (!merchantCode || !securityKey) {
  return NextResponse.json(
    {
      error: 'gateway_not_configured',
      message: 'بوابة Fawry غير مكتملة الإعدادات على الخادم.',
      orderId: order.id,
    },
    { status: 501 },
  );
}
// A re-opened checkout for the same still-pending order returns the
// charge created the first time instead of calling createFawryCharge
// again with the same merchantRefNumber — Fawry rejects duplicate
// references. A new charge is created only when there is no stored one
// (first creation, or an order that was recreated after expiry).
if (reused && order.gateway_charge_ref) {
  return NextResponse.json(
    {
      success: true,
      order: orderSummary(order, reused),
      paymentReference: order.gateway_charge_ref,
      provider: 'fawry',
    },
    { status: 201 },
  );
}
const charge = await createFawryCharge({
  merchantCode,
  securityKey,
  merchantRefNumber: order.id,
  customerProfileId: dbUser.id,
  amountEgp: order.amount_piasters / 100,
  description: `CodyTeens ${order.plan} subscription`,
});
if (!charge.ok || !charge.paymentReference) {
  return NextResponse.json(
    {
      error: 'gateway_error',
      message: 'تعذر إنشاء مرجع الدفع لدى Fawry. الطلب محفوظ كمعلّق ويمكن إعادة المحاولة.',
      orderId: order.id,
      gatewayError: charge.error,
    },
    { status: 502 },
  );
}
setPaymentOrderGatewayRefs(order.id, { gatewayChargeRef: charge.paymentReference });
return NextResponse.json(
  {
    success: true,
    order: orderSummary(order, reused),
    paymentReference: charge.paymentReference,
    provider: 'fawry',
  },
  { status: 201 },
);
}
