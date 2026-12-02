import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/payments/orders/route';
import { SESSION_COOKIE, signSession, type SessionPayload } from '@/lib/session';
import { createUser, getUserById, resetTestDbForTesting } from '@/lib/server/db';
import {
  calculateOrderAmountPiasters,
  createPaymentOrder,
  fulfillPaymentWebhook,
  getPaymentOrderById,
} from '@/lib/server/payments/orders';

describe('term & programming pricing (1.1, 1.2)', () => {
  const originalEnvironment = { ...process.env };
  const secret = 'order-pricing-test-session-secret-32-chars';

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

  async function createStudentCookie(gradeId: 'grade-1' | 'grade-2') {
    const user = createUser({
      name: 'Pricing Test Student',
      email: `pricing-${gradeId}-${crypto.randomUUID()}@example.test`,
      password: 'StrongPass123!',
      gradeId,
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

  async function postOrder(cookie: string, body: Record<string, unknown>) {
    return POST(
      new NextRequest('http://localhost:3000/api/payments/orders', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ provider: 'paymob', ...body }),
      }),
    );
  }

  it('1.1: term-1 and term-2 bill 110 EGP, full term bills 200 EGP (grade-1)', async () => {
    expect(await calculateOrderAmountPiasters({ gradeId: 'grade-1', plan: 'term-1', unitIds: [] })).toBe(11000);
    expect(await calculateOrderAmountPiasters({ gradeId: 'grade-1', plan: 'term-2', unitIds: [] })).toBe(11000);
    expect(await calculateOrderAmountPiasters({ gradeId: 'grade-1', plan: 'term', unitIds: [] })).toBe(20000);
  });

  it('1.1: grade-2 has no semester plans — term-1/term-2 are unpriceable, full term is 240 EGP', async () => {
    expect(await calculateOrderAmountPiasters({ gradeId: 'grade-2', plan: 'term-1', unitIds: [] })).toBeNull();
    expect(await calculateOrderAmountPiasters({ gradeId: 'grade-2', plan: 'term-2', unitIds: [] })).toBeNull();
    expect(await calculateOrderAmountPiasters({ gradeId: 'grade-2', plan: 'term', unitIds: [] })).toBe(24000);
  });

  it('1.2: single programming tracks and the bundle are priced from PROGRAMMING_PRICING', async () => {
    expect(
      await calculateOrderAmountPiasters({ gradeId: 'grade-1', plan: 'unit', unitIds: ['track-python'] }),
    ).toBe(12000);
    expect(
      await calculateOrderAmountPiasters({ gradeId: 'grade-2', plan: 'unit', unitIds: ['track-javascript'] }),
    ).toBe(10000);
    expect(
      await calculateOrderAmountPiasters({ gradeId: 'grade-1', plan: 'unit', unitIds: ['track-scratch'] }),
    ).toBe(8000);
    expect(await calculateOrderAmountPiasters({ gradeId: 'grade-2', plan: 'bundle', unitIds: [] })).toBe(22000);
    expect(
      await calculateOrderAmountPiasters({ gradeId: 'grade-2', plan: 'unit', unitIds: ['unit-1', 'track-python'] }),
    ).toBe(7500 + 12000);
    expect(
      await calculateOrderAmountPiasters({ gradeId: 'grade-1', plan: 'unit', unitIds: ['track-unknown'] }),
    ).toBeNull();
    expect(
      await calculateOrderAmountPiasters({ gradeId: 'grade-1', plan: 'unit', unitIds: [] }),
    ).toBeNull();
  });

  it('1.1: POST /api/payments/orders with plan term-1 bills 11000 and stores the term units', async () => {
    const { user, cookie } = await createStudentCookie('grade-1');
    const response = await postOrder(cookie, { plan: 'term-1' });
    expect(response.status).toBe(201);
    const { order } = await response.json();
    expect(order.amountPiasters).toBe(11000);
    expect(order.plan).toBe('term-1');
    expect(getPaymentOrderById(order.id)).toMatchObject({
      user_id: user.id,
      plan: 'term-1',
      grade_id: 'grade-1',
      unit_ids: JSON.stringify(['g1-unit-1', 'g1-unit-2']),
      amount_piasters: 11000,
      status: 'pending',
    });
  });

  it('1.2: POST with plan bundle bills 22000 (never the full-term price) and stores the track ids', async () => {
    const { user, cookie } = await createStudentCookie('grade-2');
    const response = await postOrder(cookie, { plan: 'bundle' });
    expect(response.status).toBe(201);
    const { order } = await response.json();
    expect(order.amountPiasters).toBe(22000);
    expect(order.plan).toBe('bundle');
    expect(getPaymentOrderById(order.id)).toMatchObject({
      user_id: user.id,
      plan: 'bundle',
      unit_ids: JSON.stringify(['track-python', 'track-javascript', 'track-html', 'track-scratch']),
      amount_piasters: 22000,
    });
  });

  it('1.1/1.2: fulfilling a term-1 order grants only the term-1 units; a bundle grants its tracks', async () => {
    const { user } = await createStudentCookie('grade-1');
    const term1Order = createPaymentOrder({
      userId: user.id,
      provider: 'paymob',
      plan: 'term-1',
      gradeId: 'grade-1',
      unitIds: ['g1-unit-1', 'g1-unit-2'],
      amountPiasters: 11000,
    });
    const term1Result = fulfillPaymentWebhook({
      eventId: 'test:term1',
      provider: 'paymob',
      orderId: term1Order.id,
      paidAmountPiasters: 11000,
      providerRef: 'tx-term1',
      rawPayload: '{}',
    });
    expect(term1Result.ok).toBe(true);
    const afterTerm1 = getUserById(user.id)!;
    expect(afterTerm1.subscription_type).toBe('unit');
    expect(JSON.parse(afterTerm1.subscribed_unit_ids)).toEqual(['g1-unit-1', 'g1-unit-2']);

    const bundleOrder = createPaymentOrder({
      userId: user.id,
      provider: 'paymob',
      plan: 'bundle',
      gradeId: 'grade-1',
      unitIds: ['track-python', 'track-javascript', 'track-html', 'track-scratch'],
      amountPiasters: 22000,
    });
    const bundleResult = fulfillPaymentWebhook({
      eventId: 'test:bundle',
      provider: 'paymob',
      orderId: bundleOrder.id,
      paidAmountPiasters: 22000,
      providerRef: 'tx-bundle',
      rawPayload: '{}',
    });
    expect(bundleResult.ok).toBe(true);
    const afterBundle = getUserById(user.id)!;
    expect(JSON.parse(afterBundle.subscribed_unit_ids)).toEqual(
      expect.arrayContaining(['track-python', 'track-javascript', 'track-html', 'track-scratch']),
    );
  });
});
