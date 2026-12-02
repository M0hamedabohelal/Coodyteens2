import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { SESSION_COOKIE, getAdminEpoch, signSession } from '@/lib/session';
import {
  createUser,
  createVoucherBatch,
  getDb,
  getUserProgress,
  redeemVoucherTransaction,
  resetTestDbForTesting,
  resolveSubscriptionEntitlements,
  updateStudentAdminControls,
  updateStudentGrade,
} from '@/lib/server/db';
import { handleStudentSignup } from '@/lib/server/authHandlers';
import {
  createPaymentOrder,
  findFreshPendingOrder,
  fulfillPaymentWebhook,
  getPaymentOrderById,
  purgeExpiredPendingOrders,
  setPaymentOrderGatewayRefs,
} from '@/lib/server/payments/orders';
import {
  getMergedPricing,
  getMergedProgrammingPricing,
  mergeGradePricing,
  setPricingOverrides,
  setProgrammingPricingOverrides,
} from '@/lib/pricing';
import { POST as postAdminPricing } from '@/app/api/admin/pricing/route';
import { PATCH as patchGrade } from '@/app/api/auth/grade/route';
import { POST as changePassword } from '@/app/api/auth/password/route';
import { POST as postWebhook } from '@/app/api/webhooks/payments/[provider]/route';

/**
 * Regression tests for the final consolidation round (six reports merged):
 * soft-expire, pending-order grade/amount reuse, term+bundle entitlements,
 * bundle vouchers, pending-order grade block, admin upsert, duplicate-email
 * race, atomic password/webhook rate limits, admin pricing of term plans
 * and programming tracks/bundle, Paymob URL storage (migration 006).
 */
describe('final consolidation round', () => {
  const secret = 'final-consolidation-test-secret-32-chars!';
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    process.env.ADMIN_PASSWORD = 'AdminPassword123!';
    process.env.PAYMOB_HMAC_SECRET = 'test-hmac-secret';
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  async function studentCookie(user: { id: string; email: string; name: string; grade_id: string; session_version: number }) {
    const token = await signSession(
      {
        id: user.id,
        email: user.email,
        role: 'student',
        name: user.name,
        gradeId: user.grade_id,
        sessionVersion: user.session_version,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    return `${SESSION_COOKIE}=${token}`;
  }

  function makeStudent(gradeId: 'grade-1' | 'grade-2' = 'grade-1') {
    return createUser({
      name: 'طالب الدمج النهائي',
      email: `final-${gradeId}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.test`,
      password: 'StrongPass123!',
      gradeId,
    });
  }

  it('F1: purge soft-expires instead of deleting; late webhook gets recoverable 409 order_expired', () => {
    const user = makeStudent();
    const order = createPaymentOrder({
      userId: user.id,
      provider: 'fawry',
      plan: 'term-1',
      gradeId: 'grade-1',
      unitIds: ['g1-unit-1', 'g1-unit-2'],
      amountPiasters: 11000,
    });
    getDb()
      .prepare('UPDATE payment_orders SET expires_at = ? WHERE id = ?')
      .run(Date.now() - 1000, order.id);

    expect(purgeExpiredPendingOrders()).toBe(1);
    const kept = getPaymentOrderById(order.id);
    expect(kept).not.toBeNull();
    expect(kept!.status).toBe('expired');

    const result = fulfillPaymentWebhook({
      eventId: 'fawry:late-1',
      provider: 'fawry',
      orderId: order.id,
      paidAmountPiasters: 11000,
      providerRef: 'late-ref-1',
      rawPayload: '{}',
    });
    expect(result.ok).toBe(false);
    expect(result.status).toBe(409);
    expect(result.error).toBe('order_expired');
  });

  it('E2: findFreshPendingOrder does not reuse an order across grade or amount', () => {
    const user = makeStudent('grade-1');
    const order = createPaymentOrder({
      userId: user.id,
      provider: 'paymob',
      plan: 'term',
      gradeId: 'grade-1',
      unitIds: [],
      amountPiasters: 20000,
    });
    // Same grade + amount reuses.
    expect(
      findFreshPendingOrder({
        userId: user.id,
        provider: 'paymob',
        plan: 'term',
        unitIds: [],
        gradeId: 'grade-1',
        amountPiasters: 20000,
      })?.id,
    ).toBe(order.id);
    // Grade-2 / 240 EGP must NOT reuse the grade-1 200 EGP order.
    expect(
      findFreshPendingOrder({
        userId: user.id,
        provider: 'paymob',
        plan: 'term',
        unitIds: [],
        gradeId: 'grade-2',
        amountPiasters: 24000,
      }),
    ).toBeNull();
    // Same grade but a repriced amount must NOT reuse either.
    expect(
      findFreshPendingOrder({
        userId: user.id,
        provider: 'paymob',
        plan: 'term',
        unitIds: [],
        gradeId: 'grade-1',
        amountPiasters: 21000,
      }),
    ).toBeNull();
  });

  it('E3: Paymob payment URL is stored on the order (migration 006)', () => {
    const user = makeStudent();
    const order = createPaymentOrder({
      userId: user.id,
      provider: 'paymob',
      plan: 'unit',
      gradeId: 'grade-1',
      unitIds: ['g1-unit-1'],
      amountPiasters: 6500,
    });
    setPaymentOrderGatewayRefs(order.id, {
      paymobOrderId: 987654,
      gatewayPaymentUrl: 'https://accept.paymob.com/api/acceptance/iframes/1?payment_token=abc',
    });
    const stored = getPaymentOrderById(order.id);
    expect(stored!.paymob_order_id).toBe(987654);
    expect(stored!.gateway_payment_url).toContain('payment_token=abc');
  });

  it('F7: a term subscriber granted bundle tracks keeps them', () => {
    const resolved = resolveSubscriptionEntitlements({
      gradeId: 'grade-1',
      currentType: 'term',
      currentUnits: ['g1-unit-1', 'g1-unit-2'],
      grantedPlan: 'unit',
      grantedUnitIds: ['track-python', 'track-javascript', 'track-html', 'track-scratch'],
    });
    expect(resolved.ok).toBe(true);
    if (!resolved.ok) return;
    expect(resolved.newSubscriptionType).toBe('term');
    for (const track of ['track-python', 'track-javascript', 'track-html', 'track-scratch']) {
      expect(resolved.finalUnits).toContain(track);
    }
    expect(resolved.finalUnits).toContain('g1-unit-1');
  });

  it('F3/C3: a bundle voucher can be created and redeems to all four tracks', () => {
    const created = createVoucherBatch({
      count: 1,
      plan: 'unit',
      gradeId: null,
      unitIds: ['prog-bundle-all'],
      maxUses: 5,
    });
    expect(created).toHaveLength(1);
    expect(created[0].unitIds).toContain('prog-bundle-all');

    const user = makeStudent();
    const redeemed = redeemVoucherTransaction(
      created[0].code,
      user.id,
      'grade-1',
      'prog-bundle-all',
    );
    expect(redeemed.success).toBe(true);
    for (const track of ['track-python', 'track-javascript', 'track-html', 'track-scratch']) {
      expect(redeemed.newUnits).toContain(track);
    }
    expect(redeemed.newUnits).not.toContain('prog-bundle-all');
  });

  it('F5/C7: grade change is blocked while a fresh pending order exists', async () => {
    const user = makeStudent('grade-1');
    createPaymentOrder({
      userId: user.id,
      provider: 'paymob',
      plan: 'term-1',
      gradeId: 'grade-1',
      unitIds: ['g1-unit-1', 'g1-unit-2'],
      amountPiasters: 11000,
    });
    expect(updateStudentGrade(user.id, 'grade-2')).toEqual({
      ok: false,
      error: 'pending_order',
    });

    const cookie = await studentCookie(user);
    const res = await patchGrade(
      new NextRequest('http://localhost:3000/api/auth/grade', {
        method: 'PATCH',
        headers: {
          cookie,
          'content-type': 'application/json',
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
        },
        body: JSON.stringify({ gradeId: 'grade-2' }),
      }),
    );
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('pending_order');
  });

  it('C5: admin controls upsert progress when the user has no progress row', () => {
    const user = makeStudent();
    getDb().prepare('DELETE FROM progress WHERE user_id = ?').run(user.id);
    const rowBefore = getDb()
      .prepare('SELECT user_id FROM progress WHERE user_id = ?')
      .get(user.id);
    expect(rowBefore).toBeUndefined();

    const updated = updateStudentAdminControls(user.id, {
      gradeId: 'grade-2',
      subscriptionType: 'unit',
      subscribedUnitIds: ['unit-1'],
    });
    expect(updated).not.toBeNull();
    expect(updated!.subscriptionType).toBe('unit');
    const progress = getUserProgress(user.id);
    expect(progress).not.toBeNull();
    expect(progress!.subscriptionType).toBe('unit');
    expect(progress!.selectedGradeId).toBe('grade-2');
  });

  it('E5: two parallel signups with the same email yield one 409 email_exists, never a 500', async () => {
    const email = `race-${Date.now()}@example.test`;
    const body = {
      name: 'طالب سباق التسجيل',
      gradeId: 'grade-1',
      studentPhone: '',
      parentPhone: '',
    };
    const [first, second] = await Promise.all([
      handleStudentSignup({
        email,
        password: 'StrongPass123!',
        body,
        secret,
        clientIp: '127.0.0.1',
        emailRateLimitKey: `auth:email:${email}`,
        ipRateLimitKey: 'auth:ip:127.0.0.1',
      }),
      handleStudentSignup({
        email,
        password: 'StrongPass123!',
        body,
        secret,
        clientIp: '127.0.0.1',
        emailRateLimitKey: `auth:email:${email}`,
        ipRateLimitKey: 'auth:ip:127.0.0.1',
      }),
    ]);
    const statuses = [first.status, second.status].sort();
    expect(statuses).toContain(200);
    expect(statuses).toContain(409);
    const conflict = first.status === 409 ? first : second;
    expect((await conflict.json()).error).toBe('email_exists');
  });

  it('F4: password change consumes atomically — 5 wrong attempts, then 429', async () => {
    const user = makeStudent();
    const cookie = await studentCookie(user);
    const attempt = () =>
      changePassword(
        new NextRequest('http://localhost:3000/api/auth/password', {
          method: 'POST',
          headers: {
            cookie,
            'content-type': 'application/json',
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
          },
          body: JSON.stringify({ currentPassword: 'WrongPass123!', newPassword: 'NewPass123!' }),
        }),
      );
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      statuses.push((await attempt()).status);
    }
    expect(statuses.slice(0, 5)).toEqual([401, 401, 401, 401, 401]);
    expect(statuses[5]).toBe(429);
  });

  it('F6: parallel bad-signature webhooks are capped atomically', async () => {
    const attempt = () =>
      postWebhook(
        new NextRequest('http://localhost:3000/api/webhooks/payments/paymob?hmac=bad', {
          method: 'POST',
          headers: { 'content-type': 'application/json', host: 'localhost:3000' },
          body: JSON.stringify({ obj: { id: 'tx-1', amount_cents: 100 } }),
        }),
        { params: Promise.resolve({ provider: 'paymob' }) },
      );
    const responses = await Promise.all(Array.from({ length: 12 }, () => attempt()));
    const statuses = responses.map((r) => r.status);
    expect(statuses).toContain(401);
    expect(statuses).toContain(429);
    expect(statuses.every((s) => s === 401 || s === 429)).toBe(true);
  });

  it('E8: admin pricing overrides re-price term-1/term-2 and the programming catalog', async () => {
    const merged = mergeGradePricing('grade-1', { term1Price: 99, term2Price: 105 });
    expect(merged.term1Plan!.price).toBe(99);
    expect(merged.term2Plan!.price).toBe(105);
    expect(merged.fullTermPlan.price).toBe(200);

    setProgrammingPricingOverrides({ bundlePrice: 199, trackPrices: { 'track-python': 100 } });
    const programming = getMergedProgrammingPricing();
    expect(programming.bundlePlan.price).toBe(199);
    expect(programming.tracks.find((t) => t.id === 'track-python')!.price).toBe(100);
    expect(programming.tracks.find((t) => t.id === 'track-javascript')!.price).toBe(100);

    const adminEpoch = await getAdminEpoch();
    const adminToken = await signSession(
      {
        id: 'admin-admin@codyteens.com',
        email: 'admin@codyteens.com',
        role: 'admin',
        name: 'Admin',
        adminEpoch: adminEpoch ?? undefined,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    const res = await postAdminPricing(
      new NextRequest('http://localhost:3000/api/admin/pricing', {
        method: 'POST',
        headers: {
          cookie: `${SESSION_COOKIE}=${adminToken}`,
          'content-type': 'application/json',
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
        },
        body: JSON.stringify({
          'grade-1': { term1Price: 95 },
          programming: { bundlePrice: 180, trackPrices: { 'track-html': 80 } },
        }),
      }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.pricing['grade-1'].term1Plan.price).toBe(95);
    expect(data.programming.bundlePlan.price).toBe(180);
    expect(data.programming.tracks.find((t: { id: string }) => t.id === 'track-html').price).toBe(80);

    // Server billing follows the admin overrides.
    setPricingOverrides({ 'grade-1': { term1Price: 95 } });
    const pricing = await getMergedPricing();
    expect(pricing['grade-1'].term1Plan!.price).toBe(95);
  });
});
