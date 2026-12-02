import { describe, it, expect, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/subscription/route';
import { signSession, SESSION_COOKIE, SessionPayload } from '@/lib/session';
import {
  createUser,
  getUserByEmail,
  redeemVoucherTransaction,
  resetTestDbForTesting,
  updateUserSubscription,
} from '@/lib/server/db';
import { seedVouchersFromScript } from './helpers/loadSeedDb';

describe('R-04: Subscription Privilege Escalation Prevention', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  process.env.SESSION_SECRET = secret;

  beforeEach(() => {
    resetTestDbForTesting();
    seedVouchersFromScript();
  });

  const createStudentSessionToken = async (
    existingSubscription: 'none' | 'unit' | 'term' = 'none',
    gradeId: 'grade-1' | 'grade-2' = 'grade-2',
    email = `student_${Date.now()}_${Math.random()}@example.com`,
  ) => {
    const user = createUser({
      name: 'Test Student',
      email,
      password: 'ValidPassword123!',
      gradeId,
    });
    if (existingSubscription !== 'none') {
      updateUserSubscription(
        user.id,
        existingSubscription,
        existingSubscription === 'unit' ? ['unit-1'] : [],
      );
    }
    const payload: SessionPayload = {
      id: user.id,
      email: user.email,
      role: 'student',
      name: user.name,
      gradeId: user.grade_id,
      subscriptionType: existingSubscription,
      subscribedUnitIds: existingSubscription === 'unit' ? ['unit-1'] : [],
      sessionVersion: user.session_version,
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    return await signSession(payload, secret);
  };

  it('rejects unauthenticated requests with 401', async () => {
    const req = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({ action: 'redeem', code: 'SEED-TEST-UNIT', plan: 'term' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('prevents privilege escalation: SEED-TEST-UNIT + plan: "term" results in "unit" subscription', async () => {
    const token = await createStudentSessionToken('none');
    const req = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({
        action: 'redeem',
        code: 'SEED-TEST-UNIT',
        plan: 'term', // Attempted escalation!
        unitId: 'unit-2',
      }),
      headers: {
        'Content-Type': 'application/json',
        cookie: `${SESSION_COOKIE}=${token}`,
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.user.subscriptionType).toBe('unit'); // MUST be 'unit', NOT 'term'!
    expect(body.user.subscribedUnitIds).toContain('unit-2');
  });

  it('term voucher SEED-TEST-TERM grants term subscription with all units', async () => {
    const token = await createStudentSessionToken('none');
    const req = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({
        action: 'redeem',
        code: 'SEED-TEST-TERM',
      }),
      headers: {
        'Content-Type': 'application/json',
        cookie: `${SESSION_COOKIE}=${token}`,
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.user.subscriptionType).toBe('term');
    expect(body.user.subscribedUnitIds).toEqual(['unit-1', 'unit-2', 'unit-3', 'unit-4']);
  });

  it('rate limits voucher redemption attempts even when X-Forwarded-For is rotated (P1-A)', async () => {
    const token = await createStudentSessionToken('none');

    // Make 5 failed attempts with rotated X-Forwarded-For headers
    for (let i = 1; i <= 5; i++) {
      const req = new NextRequest('http://localhost:3000/api/subscription', {
        method: 'POST',
        body: JSON.stringify({ action: 'redeem', code: `INVALID-CODE-${i}` }),
        headers: {
          'Content-Type': 'application/json',
          cookie: `${SESSION_COOKIE}=${token}`,
          'x-forwarded-for': `10.9.9.${i}`,
        },
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    }

    // Attempt 6 must be blocked with 429
    const blockedReq = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({ action: 'redeem', code: 'INVALID-CODE-6' }),
      headers: {
        'Content-Type': 'application/json',
        cookie: `${SESSION_COOKIE}=${token}`,
        'x-forwarded-for': '10.9.9.6',
      },
    });
    const blockedRes = await POST(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get('Retry-After')).toBeTruthy();
  });

  it('rejects activating Grade 1 Term 2 unit (g1-unit-3) while Term 1 is active', async () => {
    const token = await createStudentSessionToken('none', 'grade-1');

    const req = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({
        action: 'redeem',
        code: 'SEED-TEST-UNIT',
        unitId: 'g1-unit-3',
      }),
      headers: {
        'Content-Type': 'application/json',
        cookie: `${SESSION_COOKIE}=${token}`,
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe('term_locked');
  });

  it('2.2: rejects orphaned session token and never auto-provisions missing users on redemption', async () => {
    const orphanEmail = 'orphan_missing@example.com';
    const orphanToken = await signSession(
      {
        id: 'usr_non_existent',
        email: orphanEmail,
        role: 'student',
        name: 'Orphan User',
        gradeId: 'grade-2',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    const res = await POST(
      new NextRequest('http://localhost:3000/api/subscription', {
        method: 'POST',
        body: JSON.stringify({ action: 'redeem', code: 'SEED-TEST-TERM' }),
        headers: {
          'Content-Type': 'application/json',
          cookie: `${SESSION_COOKIE}=${orphanToken}`,
        },
      }),
    );
    expect(res.status).toBe(401);
    expect(getUserByEmail(orphanEmail)).toBeNull();

    const directTx = redeemVoucherTransaction('SEED-TEST-TERM', 'usr_non_existent', 'grade-2');
    expect(directTx.success).toBe(false);
    expect(directTx.status).toBe(404);
    expect(directTx.error).toBe('user_not_found');
    expect(getUserByEmail('usr_non_existent@student.codyteens.edu.eg')).toBeNull();
  });
});
