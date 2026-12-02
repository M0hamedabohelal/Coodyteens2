import crypto from 'node:crypto';

/**
 * Injectable gateway HTTP client (Paymob + Fawry).
 *
 * All gateway calls go through the `fetchFn` parameter (defaulting to the
 * global `fetch`) so unit tests can mock the gateway without touching the
 * network. No live gateway credentials exist in this repo; these functions
 * implement the documented server-side hand-off (auth token -> order
 * registration -> payment key -> hosted URL for Paymob; charge/reference
 * creation for Fawry) and have NOT been verified against a live gateway.
 */

export type GatewayFetch = (
  input: string,
  init?: RequestInit,
) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  text?(): Promise<string>;
}>;

const PAYMOB_BASE = 'https://accept.paymob.com';
const FAWRY_CHARGE_URL = 'https://atfawry.fawry.com/ECommerceWeb/Fawry/payments/charge';

const defaultFetch: GatewayFetch = (input, init) =>
  fetch(input, init) as unknown as Promise<{
    ok: boolean;
    status: number;
    json(): Promise<unknown>;
  }>;

async function readJson(res: { ok: boolean; json(): Promise<unknown> }): Promise<{
  ok: boolean;
  data: Record<string, unknown>;
}> {
  if (!res.ok) return { ok: false, data: {} };
  try {
    const data = (await res.json()) as Record<string, unknown>;
    return { ok: true, data };
  } catch {
    return { ok: false, data: {} };
  }
}

export interface PaymobHandoffInput {
  apiKey: string;
  integrationId: string;
  iframeId: string;
  amountCents: number;
  merchantOrderId: string;
  customerEmail: string;
  customerName?: string;
}

export interface PaymobHandoffResult {
  ok: boolean;
  paymentUrl?: string;
  paymentToken?: string;
  /** Paymob-side order id, stored on the local order for reconciliation. */
  paymobOrderId?: number;
  error?: string;
}

/**
 * Paymob hand-off: auth token -> order registration -> payment intention
 * (payment key) -> hosted payment URL. `amountCents` is in piasters,
 * currency is always EGP. The payment-keys request must carry the Paymob
 * order id returned by `/api/ecommerce/orders` — the local `ord_…` id is
 * sent to Paymob only as `merchant_order_id`, so the webhook can be
 * matched back to our order.
 */
export async function createPaymobPayment(
  input: PaymobHandoffInput,
  fetchFn: GatewayFetch = defaultFetch,
): Promise<PaymobHandoffResult> {
  try {
    const authRes = await fetchFn(`${PAYMOB_BASE}/api/auth/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: input.apiKey }),
      signal: AbortSignal.timeout(10000),
    });
    const auth = await readJson(authRes);
    const authToken = auth.ok ? (auth.data.token as string | undefined) : undefined;
    if (!authToken) return { ok: false, error: 'paymob_auth_failed' };

    const orderRes = await fetchFn(`${PAYMOB_BASE}/api/ecommerce/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        auth_token: authToken,
        delivery_needed: false,
        amount_cents: Math.trunc(input.amountCents),
        currency: 'EGP',
        merchant_order_id: input.merchantOrderId,
        items: [],
      }),
      signal: AbortSignal.timeout(10000),
    });
    const order = await readJson(orderRes);
    const paymobOrderId = order.ok ? (order.data.id as number | undefined) : undefined;
    if (typeof paymobOrderId !== 'number') {
      return { ok: false, error: 'paymob_order_failed' };
    }

    const keyRes = await fetchFn(`${PAYMOB_BASE}/api/acceptance/payment_keys`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        auth_token: authToken,
        amount_cents: Math.trunc(input.amountCents),
        expiration: 3600,
        order_id: paymobOrderId,
        billing_data: {
          first_name: (input.customerName || 'CodyTeens').trim().slice(0, 50) || 'CodyTeens',
          last_name: 'Student',
          email: input.customerEmail,
          phone_number: 'NA',
          apartment: 'NA',
          floor: 'NA',
          street: 'NA',
          building: 'NA',
          shipping_method: 'NA',
          postal_code: 'NA',
          city: 'NA',
          country: 'NA',
          state: 'NA',
        },
        currency: 'EGP',
        integration_id: Number(input.integrationId),
      }),
      signal: AbortSignal.timeout(10000),
    });
    const key = await readJson(keyRes);
    const paymentToken = key.ok ? (key.data.token as string | undefined) : undefined;
    if (!paymentToken) return { ok: false, error: 'paymob_payment_key_failed' };

    return {
      ok: true,
      paymentToken,
      paymobOrderId,
      paymentUrl: `${PAYMOB_BASE}/api/acceptance/iframes/${encodeURIComponent(input.iframeId)}?payment_token=${encodeURIComponent(paymentToken)}`,
    };
  } catch {
    return { ok: false, error: 'paymob_unreachable' };
  }
}

export interface FawryHandoffInput {
  merchantCode: string;
  securityKey: string;
  merchantRefNumber: string;
  customerProfileId: string;
  amountEgp: number;
  description: string;
}

export interface FawryHandoffResult {
  ok: boolean;
  /** Fawry reference number the student pays with (at Fawry outlets / app). */
  paymentReference?: string;
  statusCode?: number;
  error?: string;
}

/**
 * Fawry charge creation (`PAYATFAWRY`). The request is signed with
 * SHA-256 over the documented charge fields + security key. The returned
 * `fawryRefNumber` is the payment reference; there is no hosted redirect
 * URL for this method — the student completes payment with the reference.
 *
 * NOTE: the charge signature field order follows Fawry's published
 * documentation as recorded in this repo; confirm it against Fawry's live
 * docs before enabling Fawry in production (no live verification exists).
 */
export async function createFawryCharge(
  input: FawryHandoffInput,
  fetchFn: GatewayFetch = defaultFetch,
): Promise<FawryHandoffResult> {
  try {
    const amount = input.amountEgp.toFixed(2);
    const signature = crypto
      .createHash('sha256')
      .update(
        [
          input.merchantCode,
          input.merchantRefNumber,
          input.customerProfileId,
          'PAYATFAWRY',
          amount,
          '',
          '',
          '',
          '',
          '',
          input.securityKey,
        ].join(''),
      )
      .digest('hex');

    const res = await fetchFn(FAWRY_CHARGE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchantCode: input.merchantCode,
        merchantRefNumber: input.merchantRefNumber,
        customerProfileId: input.customerProfileId,
        paymentMethod: 'PAYATFAWRY',
        amount: Number(amount),
        currencyCode: 'EGP',
        description: input.description,
        chargeItems: [
          {
            itemId: input.merchantRefNumber,
            description: input.description,
            price: Number(amount),
            quantity: 1,
          },
        ],
        signature,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const parsed = await readJson(res);
    if (!parsed.ok) return { ok: false, error: 'fawry_charge_failed' };
    const ref = parsed.data.fawryRefNumber as string | undefined;
    if (!ref) return { ok: false, error: 'fawry_reference_missing' };
    return {
      ok: true,
      paymentReference: ref,
      statusCode:
        typeof parsed.data.statusCode === 'number' ? parsed.data.statusCode : undefined,
    };
  } catch {
    return { ok: false, error: 'fawry_unreachable' };
  }
}
