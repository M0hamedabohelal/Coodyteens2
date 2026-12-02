import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import {
  GET as getAdminVouchers,
  POST as postAdminVouchers,
  PATCH as patchAdminVouchers,
} from '@/app/api/admin/vouchers/route';
import {
  POST as postPaymentOrder,
  GET as getGatewayReadiness,
} from '@/app/api/payments/orders/route';
import { POST as postPaymentWebhook } from '@/app/api/webhooks/payments/[provider]/route';
import { signSession, SESSION_COOKIE } from '@/lib/session';
import {
  createUser,
  getUserById,
  redeemVoucherTransaction,
  resetTestDbForTesting,
} from '@/lib/server/db';
import { computePaymobHmac, computeFawrySignature } from '@/lib/server/payments/providers';
import { createPaymentOrder } from '@/lib/server/payments/orders';

describe('Admin Vouchers CRUD & Payment Gateway Webhook Verification', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  const origEnv = { ...process.env };
  let adminToken: string;

  beforeEach(async () => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    resetTestDbForTesting();

    adminToken = await signSession(
      {
        id: 'admin-main',
        email: 'admin@codyteens.com',
        role: 'admin',
        name: 'مشرف المنصة',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  function adminReq(
    url: string,
    init: { method?: string; headers?: Record<string, string>; body?: string } = {},
  ) {
    return new NextRequest(url, {
      method: init.method,
      body: init.body,
      headers: {
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        'sec-fetch-site': 'same-origin',
        'sec-fetch-mode': 'cors',
        cookie: `${SESSION_COOKIE}=${adminToken}`,
        ...(init.headers || {}),
      },
    });
  }

  it('creates cryptographic voucher batches, exports safe CSV, toggles active status, and enforces grade scoping', async () => {
    const createRes = await postAdminVouchers(
      adminReq('http://localhost:3000/api/admin/vouchers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count: 3,
          prefix: '=EVO', // formula-like chars stripped on generation anyway
          plan: 'unit',
          gradeId: 'grade-2',
          unitIds: ['unit-2'],
          maxUses: 2,
        }),
      }),
    );
    expect(createRes.status).toBe(201);
    const createdBody = await createRes.json();
    expect(createdBody.vouchers).toHaveLength(3);
    const firstCode: string = createdBody.vouchers[0].code;
    expect(firstCode).toMatch(/^EVO-[A-Z0-9]{4}-[A-Z0-9]{4}$/);

    // CSV export includes UTF-8 BOM bytes and generated codes
    const csvRes = await getAdminVouchers(
      adminReq('http://localhost:3000/api/admin/vouchers?format=csv'),
    );
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers.get('content-type')).toContain('text/csv');
    const rawCsv = Buffer.from(await csvRes.arrayBuffer());
    expect(rawCsv.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))).toBe(true);
    const csvText = rawCsv.toString('utf8');
    expect(csvText).toContain('"الكود"');
    expect(csvText).toContain(firstCode);

    // Grade-1 student cannot redeem Grade-2 locked voucher
    const g1Student = createUser({
      name: 'طالب أولى',
      email: `v_g1_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-1',
    });
    const wrongGrade = redeemVoucherTransaction(firstCode, g1Student.id, 'grade-1');
    expect(wrongGrade.success).toBe(false);
    expect(wrongGrade.error).toBe('grade_mismatch');

    // Immediate disable blocks redemption even for matching grade
    const patchRes = await patchAdminVouchers(
      adminReq('http://localhost:3000/api/admin/vouchers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: firstCode, isActive: false }),
      }),
    );
    expect(patchRes.status).toBe(200);
    expect((await patchRes.json()).voucher.isActive).toBe(false);

    const g2Student = createUser({
      name: 'طالب ثانية',
      email: `v_g2_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    const blocked = redeemVoucherTransaction(firstCode, g2Student.id, 'grade-2');
    expect(blocked.success).toBe(false);
    expect(blocked.error).toBe('invalid_code');

    // Re-enable allows redemption cleanly
    await patchAdminVouchers(
      adminReq('http://localhost:3000/api/admin/vouchers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: firstCode, isActive: true }),
      }),
    );
    const redeemed = redeemVoucherTransaction(firstCode, g2Student.id, 'grade-2');
    expect(redeemed.success).toBe(true);
    expect(redeemed.newUnits).toContain('unit-2');
  });

  it('denies non-admin students from /api/admin/vouchers', async () => {
    const studentToken = await signSession(
      {
        id: 's-1',
        email: 's1@example.com',
        role: 'student',
        name: 'Student',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    const req = new NextRequest('http://localhost:3000/api/admin/vouchers', {
      headers: { host: 'localhost:3000', cookie: `${SESSION_COOKIE}=${studentToken}` },
    });
    const res = await getAdminVouchers(req);
    expect(res.status).toBe(403);
  });

  it('fails closed when online gateways are unconfigured, and validates Paymob HMAC-SHA512 + idempotency when configured', async () => {
    delete process.env.PAYMOB_API_KEY;
    delete process.env.PAYMOB_HMAC_SECRET;
    delete process.env.FAWRY_MERCHANT_CODE;
    delete process.env.FAWRY_SECURITY_KEY;

    const student = createUser({
      name: 'طالب دفع',
      email: `pay_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    const studentToken = await signSession(
      {
        id: student.id,
        email: student.email,
        role: 'student',
        name: student.name,
        gradeId: 'grade-2',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    const readinessRes = await getGatewayReadiness(
      new NextRequest('http://localhost:3000/api/payments/orders', {
        headers: { host: 'localhost:3000' },
      }),
    );
    expect(await readinessRes.json()).toEqual({
      paymobEnabled: false,
      fawryEnabled: false,
      anyOnlineGatewayEnabled: false,
    });

    const unconfiguredOrderRes = await postPaymentOrder(
      new NextRequest('http://localhost:3000/api/payments/orders', {
        method: 'POST',
        headers: {
          host: 'localhost:3000',
          cookie: `${SESSION_COOKIE}=${studentToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ provider: 'paymob', plan: 'term' }),
      }),
    );
    expect(unconfiguredOrderRes.status).toBe(501);

    // Unconfigured webhook must fail closed with 503
    const unconfiguredWebhookRes = await postPaymentWebhook(
      new NextRequest('http://localhost:3000/api/webhooks/payments/paymob', {
        method: 'POST',
        body: JSON.stringify({ obj: { id: 1 } }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(unconfiguredWebhookRes.status).toBe(503);

    // Now configure Paymob secret and verify HMAC + amount + idempotency
    process.env.PAYMOB_API_KEY = 'paymob-key-test';
    process.env.PAYMOB_HMAC_SECRET = 'paymob-hmac-secret-test';

    const order = createPaymentOrder({
      userId: student.id,
      provider: 'paymob',
      plan: 'term',
      gradeId: 'grade-2',
      unitIds: [],
      amountPiasters: 18000,
    });

    const obj = {
      id: 901234,
      amount_cents: 18000,
      created_at: '2026-11-30T16:00:00Z',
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
      order: { id: 555, merchant_order_id: order.id },
      owner: 1,
      pending: false,
      source_data: { pan: '2346', sub_type: 'MasterCard', type: 'card' },
      success: true,
    };

    // Tampered HMAC -> 401
    const badHmacRes = await postPaymentWebhook(
      new NextRequest('http://localhost:3000/api/webhooks/payments/paymob?hmac=deadbeef', {
        method: 'POST',
        body: JSON.stringify({ obj }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(badHmacRes.status).toBe(401);

    // Underpaid amount with valid HMAC -> 400
    const shortObj = { ...obj, id: 901235, amount_cents: 100 };
    const shortHmac = computePaymobHmac(shortObj, process.env.PAYMOB_HMAC_SECRET);
    const shortRes = await postPaymentWebhook(
      new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${shortHmac}`, {
        method: 'POST',
        body: JSON.stringify({ obj: shortObj }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(shortRes.status).toBe(400);

    // Valid signature + matching amount -> 200 & activates subscription
    const goodHmac = computePaymobHmac(obj, process.env.PAYMOB_HMAC_SECRET);
    const goodRes = await postPaymentWebhook(
      new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${goodHmac}`, {
        method: 'POST',
        body: JSON.stringify({ obj }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(goodRes.status).toBe(200);
    expect((await goodRes.json()).idempotent).toBe(false);

    const upgraded = getUserById(student.id)!;
    expect(upgraded.subscription_type).toBe('term');
    expect(JSON.parse(upgraded.subscribed_unit_ids)).toEqual([
      'unit-1',
      'unit-2',
      'unit-3',
      'unit-4',
    ]);

    // Duplicate delivery -> 200 idempotent: true
    const dupRes = await postPaymentWebhook(
      new NextRequest(`http://localhost:3000/api/webhooks/payments/paymob?hmac=${goodHmac}`, {
        method: 'POST',
        body: JSON.stringify({ obj }),
      }),
      { params: Promise.resolve({ provider: 'paymob' }) },
    );
    expect(dupRes.status).toBe(200);
    expect((await dupRes.json()).idempotent).toBe(true);
  });

  it('validates Fawry SHA-256 signature on webhook callbacks', async () => {
    process.env.FAWRY_SECURITY_KEY = 'fawry-sec-key-test';
    const student = createUser({
      name: 'طالب فوري',
      email: `fawry_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    const order = createPaymentOrder({
      userId: student.id,
      provider: 'fawry',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-3'],
      amountPiasters: 6000,
    });

    const basePayload = {
      fawryRefNumber: 'FWR998877',
      merchantRefNumber: order.id,
      paymentAmount: 60,
      orderAmount: 60,
      orderStatus: 'PAID',
      paymentMethod: 'PAYATFAWRY',
      paymentRefrenceNumber: 'REF123',
      currency: 'EGP',
    };
    const sig = computeFawrySignature(basePayload, process.env.FAWRY_SECURITY_KEY);

    const badRes = await postPaymentWebhook(
      new NextRequest('http://localhost:3000/api/webhooks/payments/fawry', {
        method: 'POST',
        body: JSON.stringify({ ...basePayload, messageSignature: '0'.repeat(64) }),
      }),
      { params: Promise.resolve({ provider: 'fawry' }) },
    );
    expect(badRes.status).toBe(401);

    const okRes = await postPaymentWebhook(
      new NextRequest('http://localhost:3000/api/webhooks/payments/fawry', {
        method: 'POST',
        body: JSON.stringify({ ...basePayload, messageSignature: sig }),
      }),
      { params: Promise.resolve({ provider: 'fawry' }) },
    );
    expect(okRes.status).toBe(200);

    const updated = getUserById(student.id)!;
    expect(updated.subscription_type).toBe('unit');
    expect(JSON.parse(updated.subscribed_unit_ids)).toContain('unit-3');
  });
});
