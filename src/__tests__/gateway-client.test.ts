import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import { POST as postPaymentOrder } from '@/app/api/payments/orders/route';
import { SESSION_COOKIE, signSession } from '@/lib/session';
import { createUser, resetTestDbForTesting } from '@/lib/server/db';
import {
  createFawryCharge,
  createPaymobPayment,
  type GatewayFetch,
} from '@/lib/server/payments/gatewayClient';

/**
 * Gateway hand-off tests (review §1, high #2: online payment never reaches
 * Paymob/Fawry).
 *
 * The gateway client (`src/lib/server/payments/gatewayClient.ts`) landed
 * while this file was being written, so these tests run against its real
 * API — injectable `fetchFn`, no live network:
 * - Paymob: `createPaymobPayment({ apiKey, integrationId, iframeId,
 *   amountCents, merchantOrderId, customerEmail })` does auth token ->
 *   order registration (`/api/ecommerce/orders`) -> payment-key intention
 *   (carrying the Paymob order id) -> hosted iframe URL, resolving
 *   `{ ok, paymentUrl, paymentToken, paymobOrderId }`.
 * - Fawry: `createFawryCharge({ merchantCode, securityKey,
 *   merchantRefNumber, customerProfileId, amountEgp, description })` signs
 *   and posts a PAYATFAWRY charge, resolving `{ ok, paymentReference }`.
 *   There is no hosted Fawry URL for this method — the student pays with
 *   the reference.
 * - Missing gateway env vars are a route-level 501 `gateway_not_configured`
 *   from `POST /api/payments/orders` (the client itself takes explicit
 *   credentials, so it has no env to miss). Note the orders route has a
 *   VITEST carve-out: in tests it never calls the live gateway, so the
 *   route->paymentUrl hop itself is covered here only through the client
 *   tests, not end-to-end.
 */

const secret = 'test-secret-key-at-least-32-characters-long!';

function jsonFetchResult(body: unknown, status = 200): Awaited<ReturnType<GatewayFetch>> {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

describe('gateway client hand-off', () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    process.env.PAYMOB_API_KEY = 'paymob-key-test';
    process.env.PAYMOB_HMAC_SECRET = 'paymob-hmac-secret-test';
    process.env.PAYMOB_IFRAME_ID = '12345';
    process.env.PAYMOB_INTEGRATION_ID = '67890';
    process.env.FAWRY_MERCHANT_CODE = 'fawry-merchant-test';
    process.env.FAWRY_SECURITY_KEY = 'fawry-sec-key-test';
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  async function makeStudentToken() {
    const student = createUser({
      name: 'طالب بوابة',
      email: `gateway_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    return signSession(
      {
        id: student.id,
        email: student.email,
        role: 'student',
        name: student.name,
        gradeId: 'grade-2',
        sessionVersion: student.session_version,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
  }

  function orderRequest(token: string, provider: 'paymob' | 'fawry') {
    return new NextRequest('http://localhost:3000/api/payments/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        cookie: `${SESSION_COOKIE}=${token}`,
      },
      body: JSON.stringify({ provider, plan: 'term' }),
    });
  }

  it('Paymob: auth token -> order registration -> payment key (with the Paymob order id) -> hosted URL', async () => {
    const fetchFn: GatewayFetch = vi.fn(async (url, init) => {
      if (url.includes('/api/auth/tokens')) {
        expect(JSON.parse(String(init?.body))).toEqual({ api_key: 'paymob-key-test' });
        return jsonFetchResult({ token: 'paymob-auth-token' });
      }
      if (url.includes('/api/ecommerce/orders')) {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
        expect(body.auth_token).toBe('paymob-auth-token');
        expect(body.amount_cents).toBe(7500);
        expect(body.currency).toBe('EGP');
        expect(body.merchant_order_id).toBe('ord_test_paymob_1');
        return jsonFetchResult({ id: 987654321 });
      }
      if (url.includes('/api/acceptance/payment_keys')) {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
        expect(body.auth_token).toBe('paymob-auth-token');
        expect(body.amount_cents).toBe(7500);
        expect(body.order_id).toBe(987654321);
        expect(body.currency).toBe('EGP');
        expect(body.integration_id).toBe(67890);
        return jsonFetchResult({ token: 'paymob-payment-key-123' });
      }
      throw new Error(`unexpected gateway URL: ${url}`);
    });

    const result = await createPaymobPayment(
      {
        apiKey: 'paymob-key-test',
        integrationId: '67890',
        iframeId: '12345',
        amountCents: 7500,
        merchantOrderId: 'ord_test_paymob_1',
        customerEmail: 'student@example.com',
        customerName: 'Test Student',
      },
      fetchFn,
    );

    expect(result).toEqual({
      ok: true,
      paymentToken: 'paymob-payment-key-123',
      paymobOrderId: 987654321,
      paymentUrl:
        'https://accept.paymob.com/api/acceptance/iframes/12345?payment_token=paymob-payment-key-123',
    });
    expect(fetchFn).toHaveBeenCalledTimes(3);
  });

  it('Paymob: failed order registration returns paymob_order_failed without requesting a payment key', async () => {
    const fetchFn: GatewayFetch = vi.fn(async (url) => {
      if (url.includes('/api/auth/tokens')) {
        return jsonFetchResult({ token: 'paymob-auth-token' });
      }
      if (url.includes('/api/ecommerce/orders')) {
        return jsonFetchResult({ message: 'order rejected' }, 400);
      }
      throw new Error(`unexpected gateway URL: ${url}`);
    });

    const result = await createPaymobPayment(
      {
        apiKey: 'paymob-key-test',
        integrationId: '67890',
        iframeId: '12345',
        amountCents: 7500,
        merchantOrderId: 'ord_test_paymob_1',
        customerEmail: 'student@example.com',
      },
      fetchFn,
    );

    expect(result).toEqual({ ok: false, error: 'paymob_order_failed' });
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('Paymob: failed auth returns paymob_auth_failed without requesting a payment key', async () => {
    const fetchFn: GatewayFetch = vi.fn(async () =>
      jsonFetchResult({ message: 'invalid api key' }, 401),
    );

    const result = await createPaymobPayment(
      {
        apiKey: 'bad-key',
        integrationId: '67890',
        iframeId: '12345',
        amountCents: 7500,
        merchantOrderId: 'ord_test_paymob_1',
        customerEmail: 'student@example.com',
      },
      fetchFn,
    );

    expect(result).toEqual({ ok: false, error: 'paymob_auth_failed' });
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('Fawry: signed charge returns a payment reference (no hosted URL for PAYATFAWRY)', async () => {
    const fetchFn: GatewayFetch = vi.fn(async (url, init) => {
      expect(url).toBe('https://atfawry.fawry.com/ECommerceWeb/Fawry/payments/charge');
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      expect(body.merchantCode).toBe('fawry-merchant-test');
      expect(body.merchantRefNumber).toBe('ord_test_fawry_1');
      expect(body.customerProfileId).toBe('student-profile-1');
      expect(body.paymentMethod).toBe('PAYATFAWRY');
      expect(body.amount).toBe(75);
      expect(body.currencyCode).toBe('EGP');
      // The charge signature is SHA-256 over the documented charge fields +
      // security key; recompute it independently here.
      const expectedSignature = crypto
        .createHash('sha256')
        .update(
          [
            'fawry-merchant-test',
            'ord_test_fawry_1',
            'student-profile-1',
            'PAYATFAWRY',
            '75.00',
            '',
            '',
            '',
            '',
            '',
            'fawry-sec-key-test',
          ].join(''),
        )
        .digest('hex');
      expect(body.signature).toBe(expectedSignature);
      return jsonFetchResult({ fawryRefNumber: 'FWR-REF-1', statusCode: 200 });
    });

    const result = await createFawryCharge(
      {
        merchantCode: 'fawry-merchant-test',
        securityKey: 'fawry-sec-key-test',
        merchantRefNumber: 'ord_test_fawry_1',
        customerProfileId: 'student-profile-1',
        amountEgp: 75,
        description: 'CodyTeens term subscription',
      },
      fetchFn,
    );

    expect(result).toEqual({ ok: true, paymentReference: 'FWR-REF-1', statusCode: 200 });
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('Fawry: failed charge returns fawry_charge_failed', async () => {
    const fetchFn: GatewayFetch = vi.fn(async () =>
      jsonFetchResult({ error: 'bad merchant' }, 400),
    );

    const result = await createFawryCharge(
      {
        merchantCode: 'fawry-merchant-test',
        securityKey: 'fawry-sec-key-test',
        merchantRefNumber: 'ord_test_fawry_1',
        customerProfileId: 'student-profile-1',
        amountEgp: 75,
        description: 'CodyTeens term subscription',
      },
      fetchFn,
    );

    expect(result).toEqual({ ok: false, error: 'fawry_charge_failed' });
  });

  it('Fawry: re-opening checkout for the same pending order returns the stored charge instead of creating a duplicate', async () => {
    const token = await makeStudentToken();
    const fetchMock = vi.fn(async (url: string) => {
      expect(url).toBe('https://atfawry.fawry.com/ECommerceWeb/Fawry/payments/charge');
      return jsonFetchResult({ fawryRefNumber: 'FWR-REF-1', statusCode: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    // The orders route skips the live gateway under VITEST, so run these
    // two POSTs with the flag lifted: the in-memory DB singleton is
    // already initialized, so no other code path switches databases.
    const vitestFlag = process.env.VITEST;
    try {
      delete process.env.VITEST;
      const body = JSON.stringify({ provider: 'fawry', plan: 'unit', unitIds: ['unit-2'] });
      const headers = {
        'Content-Type': 'application/json',
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        cookie: `${SESSION_COOKIE}=${token}`,
      };
      const first = await postPaymentOrder(
        new NextRequest('http://localhost:3000/api/payments/orders', {
          method: 'POST',
          headers,
          body,
        }),
      );
      expect(first.status).toBe(201);
      const firstData = await first.json();
      expect(firstData.paymentReference).toBe('FWR-REF-1');
      expect(firstData.order.reused).toBe(false);

      const second = await postPaymentOrder(
        new NextRequest('http://localhost:3000/api/payments/orders', {
          method: 'POST',
          headers,
          body,
        }),
      );
      expect(second.status).toBe(201);
      const secondData = await second.json();
      expect(secondData.order.id).toBe(firstData.order.id);
      expect(secondData.order.reused).toBe(true);
      expect(secondData.paymentReference).toBe('FWR-REF-1');
      // The charge endpoint was hit exactly once: the second checkout
      // returned the stored reference without re-creating the charge.
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      if (vitestFlag !== undefined) process.env.VITEST = vitestFlag;
      vi.unstubAllGlobals();
    }
  });

  it('missing gateway env vars give 501 gateway_not_configured from POST /api/payments/orders', async () => {
    const token = await makeStudentToken();

    delete process.env.PAYMOB_API_KEY;
    delete process.env.PAYMOB_HMAC_SECRET;
    const paymobRes = await postPaymentOrder(orderRequest(token, 'paymob'));
    expect(paymobRes.status).toBe(501);
    expect((await paymobRes.json()).error).toBe('gateway_not_configured');

    delete process.env.FAWRY_MERCHANT_CODE;
    delete process.env.FAWRY_SECURITY_KEY;
    const fawryRes = await postPaymentOrder(orderRequest(token, 'fawry'));
    expect(fawryRes.status).toBe(501);
    expect((await fawryRes.json()).error).toBe('gateway_not_configured');
  });
});
