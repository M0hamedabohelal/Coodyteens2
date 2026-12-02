import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as postPaymentOrder } from '@/app/api/payments/orders/route';
import { POST as postPaymentWebhook } from '@/app/api/webhooks/payments/[provider]/route';
import { SESSION_COOKIE, signSession } from '@/lib/session';
import { computePaymobHmac } from '@/lib/server/payments/providers';
import { getAdminStats } from '@/lib/server/adminStats';
import {
  createPaymentOrder,
  fulfillPaymentWebhook,
  getPaymentOrderById,
} from '@/lib/server/payments/orders';
import {
  createUser,
  createVoucherBatch,
  getDb,
  getUserById,
  isSessionJtiRevoked,
  pruneExpiredRevokedJtis,
  redeemVoucherTransaction,
  resetTestDbForTesting,
  revokeSessionJti,
} from '@/lib/server/db';

describe('phase 4 hardening (4.1, 4.2, 4.4, 4.6)', () => {
  const secret = 'phase4-test-session-secret-32-characters';
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    process.env.PAYMOB_API_KEY = 'test-paymob-api-key';
    process.env.PAYMOB_HMAC_SECRET = 'test-paymob-hmac-secret';
    process.env.PAYMOB_INTEGRATION_ID = '1234567';
    process.env.PAYMOB_IFRAME_ID = '7654321';
    process.env.FAWRY_MERCHANT_CODE = 'fawry-merchant-test';
    process.env.FAWRY_SECURITY_KEY = 'fawry-sec-key-test';
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
    vi.unstubAllGlobals();
  });

  function makeStudent(email: string, gradeId: 'grade-1' | 'grade-2' = 'grade-2') {
    return createUser({ name: 'طالب المرحلة 4', email, password: 'StrongPass123!', gradeId });
  }

  async function studentCookie(user: ReturnType<typeof createUser>) {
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

  it('4.1: production Paymob webhook without PAYMOB_API_KEY fails closed with 503', async () => {
    const student = makeStudent(`p41-${Date.now()}@example.test`);
    const order = createPaymentOrder({
      userId: student.id,
      provider: 'paymob',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-1'],
      amountPiasters: 7500,
    });
    const obj = {
      id: 555100,
      amount_cents: 7500,
      created_at: '2026-12-02T12:00:00Z',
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
      order: { id: 777, merchant_order_id: order.id },
      owner: 1,
      pending: false,
      source_data: { pan: '2346', sub_type: 'MasterCard', type: 'card' },
      success: true,
    };
    const hmac = computePaymobHmac(obj, process.env.PAYMOB_HMAC_SECRET!);

    // The 503 path is production-only and skipped under VITEST, so lift
    // the flag for this call (the in-memory DB singleton is already up).
    const vitestFlag = process.env.VITEST;
    try {
      delete process.env.VITEST;
      delete process.env.PAYMOB_API_KEY;
      delete process.env.PAYMOB_VERIFY_VIA_API;
      process.env = { ...process.env, NODE_ENV: 'production' };
      const res = await postPaymentWebhook(
        new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${hmac}`, {
          method: 'POST',
          body: JSON.stringify({ obj }),
        }),
        { params: Promise.resolve({ provider: 'paymob' }) },
      );
      expect(res.status).toBe(503);
      expect((await res.json()).error).toBe('paymob_api_key_missing');
      expect(getPaymentOrderById(order.id)?.status).toBe('pending');
    } finally {
      if (vitestFlag !== undefined) process.env.VITEST = vitestFlag;
    }
  });

  it('4.2: creating an order soft-expires expired pending orders (row kept, status expired)', async () => {
    const student = makeStudent(`p42-${Date.now()}@example.test`);
    const expired = createPaymentOrder({
      userId: student.id,
      provider: 'paymob',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-1'],
      amountPiasters: 7500,
    });
    getDb()
      .prepare('UPDATE payment_orders SET expires_at = ? WHERE id = ?')
      .run(Date.now() - 1000, expired.id);
    expect(getPaymentOrderById(expired.id)?.status).toBe('pending');

    const cookie = await studentCookie(student);
    const res = await postPaymentOrder(
      new NextRequest('http://localhost:3000/api/payments/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
          cookie,
        },
        body: JSON.stringify({ provider: 'paymob', plan: 'unit', unitIds: ['unit-2'] }),
      }),
    );
    expect(res.status).toBe(201);
    // Soft-expire (final consolidation, F1): the row stays so a late
    // gateway payment still finds it and gets a recoverable 409
    // order_expired instead of a 404 order_not_found.
    expect(getPaymentOrderById(expired.id)?.status).toBe('expired');
  });

  it('4.4: revoking a jti prunes revocations older than the token lifetime', () => {
    const db = getDb();
    const eightDaysAgo = Date.now() - 8 * 24 * 60 * 60 * 1000;
    db.prepare(
      'INSERT INTO session_revoked_jtis (jti, user_id, revoked_at) VALUES (?, ?, ?)',
    ).run('old-jti', 'user-old', eightDaysAgo);
    db.prepare(
      'INSERT INTO session_revoked_jtis (jti, user_id, revoked_at) VALUES (?, ?, ?)',
    ).run('fresh-jti', 'user-fresh', Date.now());
    expect(isSessionJtiRevoked('old-jti')).toBe(true);

    revokeSessionJti('new-jti', 'user-new');
    expect(isSessionJtiRevoked('old-jti')).toBe(false);
    expect(isSessionJtiRevoked('fresh-jti')).toBe(true);
    expect(isSessionJtiRevoked('new-jti')).toBe(true);
    expect(pruneExpiredRevokedJtis()).toBe(0);
  });

  it('4.6: admin revenue counts paid orders only — voucher grants add nothing', async () => {
    const payer = makeStudent(`p46-pay-${Date.now()}@example.test`);
    const order = createPaymentOrder({
      userId: payer.id,
      provider: 'paymob',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-1'],
      amountPiasters: 7500,
    });
    const fulfilled = fulfillPaymentWebhook({
      eventId: 'test:p46-pay',
      provider: 'paymob',
      orderId: order.id,
      paidAmountPiasters: 7500,
      providerRef: 'tx-p46',
      rawPayload: '{}',
    });
    expect(fulfilled.ok).toBe(true);

    const voucherStudent = makeStudent(`p46-voucher-${Date.now()}@example.test`);
    const [voucher] = createVoucherBatch({
      count: 1,
      prefix: 'P46',
      plan: 'term',
      gradeId: 'grade-2',
      unitIds: [],
      maxUses: 1,
    });
    const redeemed = redeemVoucherTransaction(voucher.code, voucherStudent.id, 'grade-2');
    expect(redeemed.success).toBe(true);
    expect(getUserById(voucherStudent.id)?.subscription_type).toBe('term');

    const stats = await getAdminStats();
    expect(stats.stats.revenue).toBe(75);
    expect(stats.stats.paidStudents).toBe(1);
    expect(stats.stats.gradeSubs['grade-2'].revenue).toBe(75);
    expect(stats.stats.gradeSubs['grade-1'].revenue).toBe(0);
    // Subscription counts are unchanged by the revenue fix.
    expect(stats.stats.termSubs).toBe(1);
    expect(stats.stats.unitSubs).toBe(1);
  });
});
