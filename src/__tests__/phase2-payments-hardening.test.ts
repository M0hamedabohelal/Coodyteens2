import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as postPaymentOrder } from '@/app/api/payments/orders/route';
import { POST as postSubscriptionRoute } from '@/app/api/subscription/route';
import { POST as postPaymentWebhook } from '@/app/api/webhooks/payments/[provider]/route';
import { signSession, SESSION_COOKIE } from '@/lib/session';
import {
  createUser,
  createVoucherBatch,
  getDb,
  getUserByEmail,
  getUserById,
  getVoucher,
  redeemVoucherTransaction,
  resetTestDbForTesting,
} from '@/lib/server/db';
import { createPaymentOrder, getPaymentOrderById } from '@/lib/server/payments/orders';
import { computeFawrySignature, computePaymobHmac } from '@/lib/server/payments/providers';

describe('Phase 2 Payment, Voucher & Webhook Hardening', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    process.env.PAYMOB_API_KEY = 'paymob-key-test';
    process.env.PAYMOB_HMAC_SECRET = 'paymob-hmac-secret-test';
    process.env.FAWRY_MERCHANT_CODE = 'fawry-merchant-test';
    process.env.FAWRY_SECURITY_KEY = 'fawry-sec-key-test';
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('2.1: conditional UPDATE enforces max_uses under parallel/repeated voucher redemptions', async () => {
    const [voucher] = createVoucherBatch({
      count: 1,
      prefix: 'RACE',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-2'],
      maxUses: 2,
    });

    const students = [1, 2, 3, 4].map((idx) =>
      createUser({
        name: `طالب ${idx}`,
        email: `race_${idx}_${Date.now()}@example.com`,
        password: 'ValidPassword123!',
        gradeId: 'grade-2',
      }),
    );

    const results = await Promise.all(
      students.map((s) => Promise.resolve(redeemVoucherTransaction(voucher.code, s.id, 'grade-2'))),
    );

    const successes = results.filter((r) => r.success);
    const failures = results.filter((r) => !r.success);
    expect(successes).toHaveLength(2);
    expect(failures).toHaveLength(2);

    const stored = getVoucher(voucher.code)!;
    expect(stored.used_count).toBe(2);
    expect(stored.used_count).toBeLessThanOrEqual(stored.max_uses);
  });

  it('2.2: redeeming a voucher with an orphan/unknown session creates no user and grants nothing', async () => {
    // A real, redeemable voucher exists, so the only reason redemption can
    // fail here is the orphan session itself.
    const [voucher] = createVoucherBatch({
      count: 1,
      prefix: 'ORPHAN',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-1'],
      maxUses: 5,
    });
    const usersBefore = (
      getDb().prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }
    ).cnt;

    // A correctly signed session token for a user id / email that does not
    // exist in the DB (e.g. deleted after login, or forged from a leaked id).
    const ghostToken = await signSession(
      {
        id: 'ghost-user-does-not-exist',
        email: 'ghost-orphan@example.com',
        role: 'student',
        name: 'Ghost',
        gradeId: 'grade-2',
        sessionVersion: 1,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    const res = await postSubscriptionRoute(
      new NextRequest('http://localhost:3000/api/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
          'sec-fetch-site': 'same-origin',
          'sec-fetch-mode': 'cors',
          cookie: `${SESSION_COOKIE}=${ghostToken}`,
        },
        body: JSON.stringify({ action: 'redeem', code: voucher.code }),
      }),
    );
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe('unauthorized');

    // No account was auto-created for the ghost session, and the voucher is untouched.
    expect(getUserById('ghost-user-does-not-exist')).toBeNull();
    expect(getUserByEmail('ghost-orphan@example.com')).toBeNull();
    expect(
      (getDb().prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }).cnt,
    ).toBe(usersBefore);
    expect(getVoucher(voucher.code)?.used_count).toBe(0);

    // Same orphan at the transaction layer: 404 user_not_found, no grant.
    const direct = redeemVoucherTransaction(voucher.code, 'ghost-user-does-not-exist', 'grade-2');
    expect(direct.success).toBe(false);
    expect(direct.status).toBe(404);
    expect(direct.error).toBe('user_not_found');

    // Control: the same voucher redeems fine for a real student, proving the
    // voucher itself was valid and only the orphan session was rejected.
    const student = createUser({
      name: 'طالب يتيم',
      email: `orphan_control_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    const control = redeemVoucherTransaction(voucher.code, student.id, 'grade-2');
    expect(control.success).toBe(true);
  });

  it('2.3: pending:true Paymob delivery grants nothing and leaves the order pending', async () => {
    const student = createUser({
      name: 'طالب دفع معلق',
      email: `pending_wh_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });

    const order = createPaymentOrder({
      userId: student.id,
      provider: 'paymob',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-1'],
      amountPiasters: 7500,
    });

    // A Paymob transaction that is still pending (authorised / in-flight):
    // success=true but pending=true must be ignored, not fulfilled.
    const pendingObj = {
      id: 555001,
      amount_cents: 7500,
      created_at: '2026-12-01T12:00:00Z',
      currency: 'EGP',
      error_occured: false,
      has_parent_card: false,
      integration_id: 123,
      is_3d_secure: true,
      is_auth: false,
      is_capture: false,
      is_refunded: false,
      is_standalone_payment: true,
      is_voided: false,
      order: { id: 777, merchant_order_id: order.id },
      owner: 1,
      pending: true,
      source_data: { pan: '2346', sub_type: 'MasterCard', type: 'card' },
      success: true,
    };
    const pendingHmac = computePaymobHmac(pendingObj, process.env.PAYMOB_HMAC_SECRET!);
    const pendingRes = await postPaymentWebhook(
      new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${pendingHmac}`, {
        method: 'POST',
        body: JSON.stringify({ obj: pendingObj }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(pendingRes.status).toBe(200);
    const pendingBody = await pendingRes.json();
    expect(pendingBody.ignored).toBe(true);
    expect(pendingBody.reason).toBe('not_paid');

    // No grant and the order stays pending.
    expect(getPaymentOrderById(order.id)?.status).toBe('pending');
    expect(getUserById(student.id)?.subscription_type).toBe('none');
    expect(getUserById(student.id)?.subscribed_unit_ids).toBe('[]');

    // The ignored pending delivery must not poison the order: a later
    // settled delivery (different tx id) for the same order still fulfils it.
    const settledObj = { ...pendingObj, id: 555002, pending: false, is_capture: true };
    const settledHmac = computePaymobHmac(settledObj, process.env.PAYMOB_HMAC_SECRET!);
    const settledRes = await postPaymentWebhook(
      new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${settledHmac}`, {
        method: 'POST',
        body: JSON.stringify({ obj: settledObj }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(settledRes.status).toBe(200);
    expect(getPaymentOrderById(order.id)?.status).toBe('paid');
    expect(getUserById(student.id)?.subscription_type).toBe('unit');
  });

  it('2.3: second webhook event with different event_id for an already paid order never grants subscription twice', async () => {
    const student = createUser({
      name: 'طالب طلب مدفوع',
      email: `paid_twice_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });

    const order = createPaymentOrder({
      userId: student.id,
      provider: 'paymob',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-1'],
      amountPiasters: 7500,
    });

    const makePaymobBody = (txId: number) => {
      const obj = {
        id: txId,
        amount_cents: 7500,
        created_at: '2026-12-01T12:00:00Z',
        currency: 'EGP',
        error_occured: false,
        has_parent_card: false,
        integration_id: 123,
        is_3d_secure: true,
        is_auth: false,
        is_capture: true,
        is_refunded: false,
        is_standalone_payment: true,
        is_voided: false,
        order: { id: 888, merchant_order_id: order.id },
        owner: 1,
        pending: false,
        source_data: { pan: '2346', sub_type: 'MasterCard', type: 'card' },
        success: true,
      };
      const hmac = computePaymobHmac(obj, process.env.PAYMOB_HMAC_SECRET!);
      return { obj, hmac };
    };

    const first = makePaymobBody(111001);
    const res1 = await postPaymentWebhook(
      new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${first.hmac}`, {
        method: 'POST',
        body: JSON.stringify({ obj: first.obj }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(res1.status).toBe(200);
    expect((await res1.json()).idempotent).toBe(false);
    expect(getPaymentOrderById(order.id)?.status).toBe('paid');

    // Simulate admin changing user subscription later; a second Paymob event for the same paid order
    // (different txId!) MUST NOT re-grant or touch the user again.
    const dbUserBeforeSecond = getUserById(student.id)!;
    const second = makePaymobBody(111002);
    const res2 = await postPaymentWebhook(
      new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${second.hmac}`, {
        method: 'POST',
        body: JSON.stringify({ obj: second.obj }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(res2.status).toBe(200);
    expect((await res2.json()).idempotent).toBe(true);
    const dbUserAfterSecond = getUserById(student.id)!;
    expect(dbUserAfterSecond.updated_at).toBe(dbUserBeforeSecond.updated_at);
  });

  it('2.4: rejects refunded, voided, error_occured, and non-EGP webhook transactions', async () => {
    const student = createUser({
      name: 'طالب عملة وحالة',
      email: `currency_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });

    const order = createPaymentOrder({
      userId: student.id,
      provider: 'paymob',
      plan: 'term',
      gradeId: 'grade-2',
      unitIds: [],
      amountPiasters: 24000,
    });

    const baseObj = {
      id: 777001,
      amount_cents: 24000,
      created_at: '2026-12-01T12:00:00Z',
      currency: 'EGP',
      error_occured: false,
      has_parent_card: false,
      integration_id: 123,
      is_3d_secure: true,
      is_auth: false,
      is_capture: true,
      is_refunded: false,
      is_standalone_payment: true,
      is_voided: false,
      order: { id: 999, merchant_order_id: order.id },
      owner: 1,
      pending: false,
      source_data: { pan: '1111', sub_type: 'Visa', type: 'card' },
      success: true,
    };

    // Refunded / voided deliveries revoke (200, order closed as refunded)
    // instead of granting; error and non-EGP deliveries are rejected 400.
    for (const override of [
      { id: 777002, is_refunded: true },
      { id: 777003, is_voided: true },
    ]) {
      const candidate = { ...baseObj, ...override };
      const hmac = computePaymobHmac(candidate, process.env.PAYMOB_HMAC_SECRET!);
      const res = await postPaymentWebhook(
        new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${hmac}`, {
          method: 'POST',
          body: JSON.stringify({ obj: candidate }),
        }),
        { params: Promise.resolve({ provider: 'paymob' }) },
      );
      expect(res.status).toBe(200);
      expect((await res.json()).revoked).toBe(true);
    }
    expect(getPaymentOrderById(order.id)?.status).toBe('refunded');

    for (const override of [
      { id: 777004, error_occured: true },
      { id: 777005, currency: 'USD' },
    ]) {
      const candidate = { ...baseObj, ...override };
      const hmac = computePaymobHmac(candidate, process.env.PAYMOB_HMAC_SECRET!);
      const res = await postPaymentWebhook(
        new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${hmac}`, {
          method: 'POST',
          body: JSON.stringify({ obj: candidate }),
        }),
        { params: Promise.resolve({ provider: 'paymob' }) },
      );
      expect(res.status).toBe(400);
    }

    // The refunded deliveries closed the never-paid order as refunded
    // (no grant); the student is still unsubscribed.
    expect(getPaymentOrderById(order.id)?.status).toBe('refunded');
    expect(getUserById(student.id)?.subscription_type).toBe('none');

    // Fawry non-EGP currency rejected when provided
    const fawryOrder = createPaymentOrder({
      userId: student.id,
      provider: 'fawry',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-1'],
      amountPiasters: 7500,
    });
    const fawryBadCurrency = {
      fawryRefNumber: 'FWR1234',
      merchantRefNumber: fawryOrder.id,
      paymentAmount: 75,
      orderAmount: 75,
      orderStatus: 'PAID',
      paymentMethod: 'PAYATFAWRY',
      paymentRefrenceNumber: 'REF1',
      currency: 'USD',
    };
    const sig = computeFawrySignature(fawryBadCurrency, process.env.FAWRY_SECURITY_KEY!);
    const fawryRes = await postPaymentWebhook(
      new NextRequest('http://localhost:3000/api/webhooks/payments/fawry', {
        method: 'POST',
        body: JSON.stringify({ ...fawryBadCurrency, messageSignature: sig }),
      }),
      { params: Promise.resolve({ provider: 'fawry' }) },
    );
    expect(fawryRes.status).toBe(400);
  });

  it('2.5: rate-limits repeated failed webhook signatures without blocking valid webhooks', async () => {
    const student = createUser({
      name: 'طالب ويب هوك',
      email: `ratelimit_wh_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });

    // Valid Paymob deliveries never trigger failure rate limit
    for (let i = 1; i <= 12; i++) {
      const ord = createPaymentOrder({
        userId: student.id,
        provider: 'paymob',
        plan: 'unit',
        gradeId: 'grade-2',
        unitIds: ['unit-1'],
        amountPiasters: 7500,
      });
      const obj = {
        id: 8000 + i,
        amount_cents: 7500,
        created_at: '2026-12-01T12:00:00Z',
        currency: 'EGP',
        error_occured: false,
        has_parent_card: false,
        integration_id: 123,
        is_3d_secure: true,
        is_auth: false,
        is_capture: true,
        is_refunded: false,
        is_standalone_payment: true,
        is_voided: false,
        order: { id: 900 + i, merchant_order_id: ord.id },
        owner: 1,
        pending: false,
        source_data: { pan: '2346', sub_type: 'MasterCard', type: 'card' },
        success: true,
      };
      const hmac = computePaymobHmac(obj, process.env.PAYMOB_HMAC_SECRET!);
      const okRes = await postPaymentWebhook(
        new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${hmac}`, {
          method: 'POST',
          body: JSON.stringify({ obj }),
        }),
        { params: Promise.resolve({ provider: 'paymob' }) },
      );
      expect(okRes.status).toBe(200);
    }

    // 10 repeated invalid signatures get blocked on 11th with 429
    for (let i = 1; i <= 10; i++) {
      const badRes = await postPaymentWebhook(
        new NextRequest('http://localhost:3000/api/webhooks/payments/paymob?hmac=deadbeef', {
          method: 'POST',
          body: JSON.stringify({ obj: { id: i } }),
        }),
        { params: Promise.resolve({ provider: 'paymob' }) },
      );
      expect(badRes.status).toBe(401);
    }

    const blockedRes = await postPaymentWebhook(
      new NextRequest('http://localhost:3000/api/webhooks/payments/paymob?hmac=deadbeef', {
        method: 'POST',
        body: JSON.stringify({ obj: { id: 99 } }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get('Retry-After')).toBeTruthy();
  });

  it('2.6: rejects client-supplied merchant_order_id/orderId/userId/amountPiasters and rejects non-ord_ webhook IDs', async () => {
    const student = createUser({
      name: 'طالب طلب آمن',
      email: `ord_bind_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    const token = await signSession(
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

    const ordersBefore = (
      getDb().prepare('SELECT COUNT(*) as cnt FROM payment_orders').get() as { cnt: number }
    ).cnt;

    // Each forged field on its own must be rejected — none of them may be
    // accepted, ignored-silently-and-processed, or used to price/bind the order.
    const forgedFields: Array<Record<string, unknown>> = [
      { merchant_order_id: 'ord_forged_victim_id' },
      { orderId: 'ord_forged_victim_id' },
      { userId: 'some-other-user-id' },
      { amountPiasters: 1 },
    ];
    for (const forged of forgedFields) {
      const res = await postPaymentOrder(
        new NextRequest('http://localhost:3000/api/payments/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
            cookie: `${SESSION_COOKIE}=${token}`,
          },
          body: JSON.stringify({ provider: 'paymob', plan: 'term', ...forged }),
        }),
      );
      expect(res.status).toBe(400);
      expect((await res.json()).error).toBe('forbidden_order_override');
    }

    // All four forged fields at once must be rejected as well.
    const hijackRes = await postPaymentOrder(
      new NextRequest('http://localhost:3000/api/payments/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
          cookie: `${SESSION_COOKIE}=${token}`,
        },
        body: JSON.stringify({
          provider: 'paymob',
          plan: 'term',
          merchant_order_id: 'ord_forged_victim_id',
          orderId: 'ord_forged_victim_id',
          userId: 'some-other-user-id',
          amountPiasters: 1,
        }),
      }),
    );
    expect(hijackRes.status).toBe(400);
    expect((await hijackRes.json()).error).toBe('forbidden_order_override');

    // No order was created by any of the rejected attempts.
    expect(
      (getDb().prepare('SELECT COUNT(*) as cnt FROM payment_orders').get() as { cnt: number })
        .cnt,
    ).toBe(ordersBefore);

    // Webhook without ord_ prefix in merchant_order_id (only numeric Paymob order.id) must be rejected
    const objNoMerchantId = {
      id: 444555,
      amount_cents: 24000,
      created_at: '2026-12-01T12:00:00Z',
      currency: 'EGP',
      error_occured: false,
      has_parent_card: false,
      integration_id: 123,
      is_3d_secure: true,
      is_auth: false,
      is_capture: true,
      is_refunded: false,
      is_standalone_payment: true,
      is_voided: false,
      order: { id: 123456, merchant_order_id: null },
      owner: 1,
      pending: false,
      source_data: { pan: '2346', sub_type: 'MasterCard', type: 'card' },
      success: true,
    };
    const hmac = computePaymobHmac(objNoMerchantId, process.env.PAYMOB_HMAC_SECRET!);
    const whRes = await postPaymentWebhook(
      new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${hmac}`, {
        method: 'POST',
        body: JSON.stringify({ obj: objNoMerchantId }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(whRes.status).toBe(400);
    expect((await whRes.json()).error).toBe('invalid_webhook_fields');
  });
});
