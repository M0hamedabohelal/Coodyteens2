export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import {
  verifyPaymobHmac,
  verifyPaymobTransactionWithApi,
  verifyFawrySignature,
  type PaymobTransactionObj,
  type FawryCallbackPayload,
} from '@/lib/server/payments/providers';
import { fulfillPaymentWebhook, revokePaymentOrder } from '@/lib/server/payments/orders';
import { checkRateLimit, recordFailedAttemptChecked } from '@/lib/server/db';
import { getClientIp } from '@/lib/server/security';

const isFlagTrue = (value: unknown): boolean => value === true || value === 'true';

/**
 * Records one signature failure atomically and reports whether the key is
 * now over its cap (F6): the increment and the limit check happen in one
 * IMMEDIATE transaction, so parallel bad-signature deliveries cannot all
 * slip past the cap. A failure past the cap answers 429 instead of 401.
 */
function sigFailureResponse(
  sigFailRateKey: string,
  error: 'invalid_json' | 'invalid_signature',
  status: 400 | 401,
): NextResponse {
  const { limited, retryAfter } = recordFailedAttemptChecked(sigFailRateKey, 10, 15 * 60);
  if (limited) {
    return NextResponse.json(
      { error: 'rate_limited', message: 'تم تجاوز عدد محاولات التوقيع الفاشلة.' },
      { status: 429, headers: { 'Retry-After': String(Math.max(1, retryAfter || 60)) } },
    );
  }
  return NextResponse.json({ error }, { status });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider } = await params;

  if (provider !== 'paymob' && provider !== 'fawry') {
    return NextResponse.json({ error: 'unsupported_provider' }, { status: 404 });
  }

  const clientIp = getClientIp(request);
  const sigFailRateKey = `webhook:sig-fail:${provider}:${clientIp}`;
  const sigRate = checkRateLimit(sigFailRateKey, 10, 15 * 60);
  if (!sigRate.allowed) {
    const retryAfter = Math.max(1, sigRate.retryAfter || 60);
    return NextResponse.json(
      { error: 'rate_limited', message: 'تم تجاوز عدد محاولات التوقيع الفاشلة.' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  const rawBody = await request.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return sigFailureResponse(sigFailRateKey, 'invalid_json', 400);
  }

  if (provider === 'paymob') {
    const hmacSecret = process.env.PAYMOB_HMAC_SECRET?.trim();
    if (!hmacSecret) {
      return NextResponse.json({ error: 'webhook_not_configured' }, { status: 503 });
    }

    const obj = (parsed.obj || parsed) as PaymobTransactionObj;
    const hmac =
      request.nextUrl.searchParams.get('hmac') ||
      request.headers.get('x-paymob-hmac') ||
      (typeof parsed.hmac === 'string' ? parsed.hmac : null);

    if (!verifyPaymobHmac(obj, hmac, hmacSecret)) {
      return sigFailureResponse(sigFailRateKey, 'invalid_signature', 401);
    }

    if (isFlagTrue(obj.is_refunded) || isFlagTrue(obj.is_voided)) {
      // Verified refund / void: revoke the granted entitlement instead of
      // dropping the event. The order must be identifiable to revoke it.
      const refundOrderId = String(obj.order?.merchant_order_id || '').trim();
      const refundTxId = String(obj.id || '').trim();
      if (!refundOrderId.startsWith('ord_') || !refundTxId) {
        return NextResponse.json({ error: 'invalid_webhook_fields' }, { status: 400 });
      }
      const revoked = revokePaymentOrder({
        eventId: `paymob:refund:${refundTxId}`,
        provider: 'paymob',
        orderId: refundOrderId,
        providerRef: refundTxId,
        rawPayload: rawBody,
      });
      if (!revoked.ok) {
        return NextResponse.json({ error: revoked.error }, { status: revoked.status });
      }
      return NextResponse.json({ ok: true, revoked: true, idempotent: Boolean(revoked.idempotent) });
    }

    if (isFlagTrue(obj.error_occured)) {
      return NextResponse.json({ error: 'transaction_rejected' }, { status: 400 });
    }

    const currency = String(obj.currency || '')
      .trim()
      .toUpperCase();
    if (currency !== 'EGP') {
      return NextResponse.json({ error: 'invalid_currency' }, { status: 400 });
    }

    const isSuccess = isFlagTrue(obj.success);
    const isPending = isFlagTrue(obj.pending);
    if (!isSuccess || isPending) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'not_paid' });
    }

    // Auth-only transactions never captured money and must not grant access.
    if (!isFlagTrue(obj.is_capture)) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'not_captured' });
    }

    const orderId = String(obj.order?.merchant_order_id || '').trim();
    const txId = String(obj.id || '').trim();
    const amountPiasters = Number(obj.amount_cents || 0);

    if (!orderId.startsWith('ord_') || !txId || !Number.isFinite(amountPiasters)) {
      return NextResponse.json({ error: 'invalid_webhook_fields' }, { status: 400 });
    }

    const apiKey = process.env.PAYMOB_API_KEY?.trim();
    // Paymob API verification is ON by default in production: it is only
    // skipped when explicitly disabled (PAYMOB_VERIFY_VIA_API=false) or in
    // unit tests. See docs/ARCHITECTURE.md and docs/ops.md.
    const verifyViaApi = process.env.PAYMOB_VERIFY_VIA_API !== 'false';
    if (verifyViaApi && !process.env.VITEST && !apiKey && process.env.NODE_ENV === 'production') {
      // Fail closed (4.1): without the key the webhook would silently fall
      // back to HMAC-only verification.
      return NextResponse.json(
        {
          error: 'paymob_api_key_missing',
          message: 'Paymob API verification is enabled but PAYMOB_API_KEY is not configured.',
        },
        { status: 503 },
      );
    }
    if (verifyViaApi && !process.env.VITEST && apiKey) {
      const apiCheck = await verifyPaymobTransactionWithApi(txId, orderId, apiKey);
      if (!apiCheck.verified) {
        return NextResponse.json(
          { error: apiCheck.reason || 'paymob_verification_failed' },
          { status: 400 },
        );
      }
    }

    const result = fulfillPaymentWebhook({
      eventId: `paymob:${txId}`,
      provider: 'paymob',
      orderId,
      paidAmountPiasters: Math.trunc(amountPiasters),
      providerRef: txId,
      rawPayload: rawBody,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, idempotent: Boolean(result.idempotent) });
  }

  // Fawry Webhook Callback
  const fawryKey = process.env.FAWRY_SECURITY_KEY?.trim();
  if (!fawryKey) {
    return NextResponse.json({ error: 'webhook_not_configured' }, { status: 503 });
  }

  const fawryPayload = parsed as FawryCallbackPayload;
  if (!verifyFawrySignature(fawryPayload, fawryKey)) {
    return sigFailureResponse(sigFailRateKey, 'invalid_signature', 401);
  }

  // Fawry currency is checked unconditionally: a missing currency is
  // rejected, not treated as "no information".
  if (String(fawryPayload.currency || '').trim().toUpperCase() !== 'EGP') {
    return NextResponse.json({ error: 'invalid_currency' }, { status: 400 });
  }

  // A Fawry refund / chargeback revokes the granted entitlement.
  if (fawryPayload.orderStatus === 'REFUNDED' || fawryPayload.orderStatus === 'CHARGEBACK') {
    const refundOrderId = String(fawryPayload.merchantRefNumber || '').trim();
    const refundRef = String(fawryPayload.fawryRefNumber || '').trim();
    if (!refundOrderId.startsWith('ord_') || !refundRef) {
      return NextResponse.json({ error: 'invalid_webhook_fields' }, { status: 400 });
    }
    const revoked = revokePaymentOrder({
      eventId: `fawry:refund:${refundRef}`,
      provider: 'fawry',
      orderId: refundOrderId,
      providerRef: refundRef,
      rawPayload: rawBody,
    });
    if (!revoked.ok) {
      return NextResponse.json({ error: revoked.error }, { status: revoked.status });
    }
    return NextResponse.json({ ok: true, revoked: true, idempotent: Boolean(revoked.idempotent) });
  }

  if (fawryPayload.orderStatus !== 'PAID') {
    return NextResponse.json({ ok: true, ignored: true, reason: 'not_paid' });
  }

  const orderId = String(fawryPayload.merchantRefNumber || '').trim();
  const fawryRef = String(fawryPayload.fawryRefNumber || '').trim();
  const paidEgp = Number(fawryPayload.paymentAmount || 0);
  if (!orderId.startsWith('ord_') || !fawryRef || !Number.isFinite(paidEgp)) {
    return NextResponse.json({ error: 'invalid_webhook_fields' }, { status: 400 });
  }

  const result = fulfillPaymentWebhook({
    eventId: `fawry:${fawryRef}`,
    provider: 'fawry',
    orderId,
    paidAmountPiasters: Math.round(paidEgp * 100),
    providerRef: fawryRef,
    rawPayload: rawBody,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, idempotent: Boolean(result.idempotent) });
}
