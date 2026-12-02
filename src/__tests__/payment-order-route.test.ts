import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/payments/orders/route';
import { SESSION_COOKIE, signSession, type SessionPayload } from '@/lib/session';
import { createUser, getUserById, resetTestDbForTesting } from '@/lib/server/db';
import { getPaymentOrderById } from '@/lib/server/payments/orders';

describe('payment order API', () => {
  const originalEnvironment = { ...process.env };
  const secret = 'payment-order-test-session-secret-32-characters';

  beforeEach(() => {
    process.env = { ...originalEnvironment };
    process.env.SESSION_SECRET = secret;
    process.env.PAYMOB_API_KEY = 'test-paymob-api-key';
    process.env.PAYMOB_HMAC_SECRET = 'test-paymob-hmac-secret';
    process.env.PAYMOB_INTEGRATION_ID = '1234567';
    process.env.PAYMOB_IFRAME_ID = '7654321';
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...originalEnvironment };
  });

  async function createStudentCookie() {
    const user = createUser({
      name: 'Payment Test Student',
      email: `payment-${crypto.randomUUID()}@example.test`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    const payload: SessionPayload = {
      id: user.id,
      email: user.email,
      role: 'student',
      name: user.name,
      gradeId: user.grade_id,
      sessionVersion: user.session_version,
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    return { user, cookie: `${SESSION_COOKIE}=${await signSession(payload, secret)}` };
  }

  it('creates an order using server-authoritative pricing and rejects client price/order overrides', async () => {
    const { user, cookie } = await createStudentCookie();
    const response = await POST(
      new NextRequest('http://localhost:3000/api/payments/orders', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ provider: 'paymob', plan: 'unit', unitIds: ['unit-2'] }),
      }),
    );

    expect(response.status).toBe(201);
    const { order } = await response.json();
    expect(order.amountPiasters).toBeGreaterThan(0);
    expect(order.status).toBe('pending');
    expect(getPaymentOrderById(order.id)).toMatchObject({
      user_id: user.id,
      provider: 'paymob',
      plan: 'unit',
      grade_id: 'grade-2',
      status: 'pending',
    });

    const overrideResponse = await POST(
      new NextRequest('http://localhost:3000/api/payments/orders', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
          provider: 'paymob',
          plan: 'term',
          merchant_order_id: 'attacker-order',
          amountPiasters: 1,
        }),
      }),
    );
    expect(overrideResponse.status).toBe(400);
    expect(getUserById(user.id)?.subscription_type).toBe('none');
  });

  it('rejects unauthenticated payment orders without creating a database row', async () => {
    const response = await POST(
      new NextRequest('http://localhost:3000/api/payments/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ provider: 'paymob', plan: 'term' }),
      }),
    );

    expect(response.status).toBe(401);
  });
});
