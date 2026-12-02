import crypto from 'node:crypto';

export type PaymentProvider = 'paymob' | 'fawry';

export interface GatewayReadiness {
  paymobEnabled: boolean;
  fawryEnabled: boolean;
  anyOnlineGatewayEnabled: boolean;
}

export function getPaymentGatewayReadiness(): GatewayReadiness {
  // Paymob needs the full hand-off set: API key + HMAC (webhook) +
  // integration id + iframe id (hosted payment URL). A partial set must not
  // present the gateway as enabled.
  const paymobEnabled = Boolean(
    process.env.PAYMOB_API_KEY?.trim() &&
      process.env.PAYMOB_HMAC_SECRET?.trim() &&
      process.env.PAYMOB_INTEGRATION_ID?.trim() &&
      process.env.PAYMOB_IFRAME_ID?.trim(),
  );
  const fawryEnabled = Boolean(
    process.env.FAWRY_MERCHANT_CODE?.trim() && process.env.FAWRY_SECURITY_KEY?.trim(),
  );
  return {
    paymobEnabled,
    fawryEnabled,
    anyOnlineGatewayEnabled: paymobEnabled || fawryEnabled,
  };
}

function timingSafeEqualHex(expectedHex: string, actualHex: string): boolean {
  const a = expectedHex.trim().toLowerCase();
  const b = actualHex.trim().toLowerCase();
  if (!/^[a-f0-9]+$/.test(a) || !/^[a-f0-9]+$/.test(b) || a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

export interface PaymobTransactionObj {
  amount_cents?: number | string;
  created_at?: string;
  currency?: string;
  error_occured?: boolean | string;
  has_parent_card?: boolean | string;
  id?: number | string;
  integration_id?: number | string;
  is_3d_secure?: boolean | string;
  is_auth?: boolean | string;
  is_capture?: boolean | string;
  is_refunded?: boolean | string;
  is_standalone_payment?: boolean | string;
  is_voided?: boolean | string;
  order?: { id?: number | string; merchant_order_id?: string | null };
  owner?: number | string;
  pending?: boolean | string;
  source_data?: { pan?: string; sub_type?: string; type?: string };
  success?: boolean | string;
}

/** Computes canonical Paymob HMAC-SHA512 digest across documented transaction fields. */
export function computePaymobHmac(obj: PaymobTransactionObj, hmacSecret: string): string {
  const str = (v: unknown) => (v === undefined || v === null ? '' : String(v));
  const concatenated = [
    str(obj.amount_cents),
    str(obj.created_at),
    str(obj.currency),
    str(obj.error_occured),
    str(obj.has_parent_card),
    str(obj.id),
    str(obj.integration_id),
    str(obj.is_3d_secure),
    str(obj.is_auth),
    str(obj.is_capture),
    str(obj.is_refunded),
    str(obj.is_standalone_payment),
    str(obj.is_voided),
    str(obj.order?.id),
    str(obj.owner),
    str(obj.pending),
    str(obj.source_data?.pan),
    str(obj.source_data?.sub_type),
    str(obj.source_data?.type),
    str(obj.success),
  ].join('');
  return crypto.createHmac('sha512', hmacSecret).update(concatenated).digest('hex');
}

export function verifyPaymobHmac(
  obj: PaymobTransactionObj,
  receivedHmac: string | null | undefined,
  hmacSecret: string,
): boolean {
  if (!receivedHmac || !hmacSecret) return false;
  const expected = computePaymobHmac(obj, hmacSecret);
  return timingSafeEqualHex(expected, receivedHmac);
}

export interface FawryCallbackPayload {
  fawryRefNumber?: string;
  merchantRefNumber?: string;
  paymentAmount?: number | string;
  orderAmount?: number | string;
  orderStatus?: string;
  paymentMethod?: string;
  paymentRefrenceNumber?: string;
  currency?: string;
  messageSignature?: string;
}

export async function verifyPaymobTransactionWithApi(
  txId: string,
  expectedOrderId: string,
  apiKey: string,
): Promise<{ verified: boolean; reason?: string }> {
  try {
    const authRes = await fetch('https://accept.paymob.com/api/auth/tokens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey }),
      signal: AbortSignal.timeout(5000),
    });
    if (!authRes.ok) return { verified: false, reason: 'paymob_auth_failed' };
    const authJson = (await authRes.json()) as { token?: string };
    if (!authJson.token) return { verified: false, reason: 'paymob_token_missing' };

    const txRes = await fetch(
      `https://accept.paymob.com/api/acceptance/transactions/${encodeURIComponent(txId)}`,
      {
        headers: { Authorization: `Bearer ${authJson.token}` },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!txRes.ok) return { verified: false, reason: 'paymob_tx_lookup_failed' };
    const tx = (await txRes.json()) as PaymobTransactionObj;

    const isSuccess = tx.success === true || tx.success === 'true';
    const isPending = tx.pending === true || tx.pending === 'true';
    const isRefunded = tx.is_refunded === true || tx.is_refunded === 'true';
    const isVoided = tx.is_voided === true || tx.is_voided === 'true';
    const hasError = tx.error_occured === true || tx.error_occured === 'true';
    // Auth-only transactions (is_auth=true, is_capture=false) never moved
    // money: they must not grant a subscription.
    const isCapture = tx.is_capture === true || tx.is_capture === 'true';

    if (!isSuccess || isPending || isRefunded || isVoided || hasError || !isCapture) {
      return { verified: false, reason: 'paymob_tx_not_settled' };
    }
    if (tx.currency !== 'EGP') {
      return { verified: false, reason: 'invalid_currency' };
    }
    const merchantOrderId = tx.order?.merchant_order_id;
    if (merchantOrderId && merchantOrderId !== expectedOrderId) {
      return { verified: false, reason: 'merchant_order_id_mismatch' };
    }
    return { verified: true };
  } catch {
    return { verified: false, reason: 'paymob_api_unreachable' };
  }
}

/** Computes Fawry V2 SHA-256 callback digest. */
export function computeFawrySignature(payload: FawryCallbackPayload, securityKey: string): string {
  const fmtAmount = (v: unknown) => {
    const num = typeof v === 'number' ? v : Number(v);
    return Number.isFinite(num) ? num.toFixed(2) : '';
  };
  const raw = [
    payload.fawryRefNumber || '',
    payload.merchantRefNumber || '',
    fmtAmount(payload.paymentAmount),
    fmtAmount(payload.orderAmount),
    payload.orderStatus || '',
    payload.paymentMethod || '',
    payload.paymentRefrenceNumber || '',
    securityKey,
  ].join('');
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function verifyFawrySignature(payload: FawryCallbackPayload, securityKey: string): boolean {
  if (!payload.messageSignature || !securityKey) return false;
  const expected = computeFawrySignature(payload, securityKey);
  return timingSafeEqualHex(expected, payload.messageSignature);
}
