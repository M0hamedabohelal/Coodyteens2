import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as postSubscription } from '@/app/api/subscription/route';
import { SESSION_COOKIE, signSession } from '@/lib/session';
import {
  createUser,
  createVoucherBatch,
  getUserById,
  redeemVoucherTransaction,
  resetTestDbForTesting,
} from '@/lib/server/db';

describe('voucher redemption for programming tracks & bundle (1.5)', () => {
  const secret = 'voucher-track-test-session-secret-32-chars';
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  function makeStudent(email: string) {
    return createUser({
      name: 'طالب فاوتشر',
      email,
      password: 'StrongPass123!',
      gradeId: 'grade-2',
    });
  }

  it('redeeming a multi-unit voucher with requestedUnitId track-python succeeds and grants the track', () => {
    const [voucher] = createVoucherBatch({
      count: 1,
      prefix: 'TRK',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-2', 'track-python'],
      maxUses: 1,
    });
    const student = makeStudent('trk1@example.test');
    const result = redeemVoucherTransaction(voucher.code, student.id, 'grade-2', 'track-python');
    expect(result.success).toBe(true);
    expect(JSON.parse(getUserById(student.id)!.subscribed_unit_ids)).toEqual(
      expect.arrayContaining(['track-python']),
    );
  });

  it('a voucher that does not list the requested track is rejected with unit_not_allowed', () => {
    const [voucher] = createVoucherBatch({
      count: 1,
      prefix: 'TRK',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-2'],
      maxUses: 1,
    });
    const student = makeStudent('trk2@example.test');
    const result = redeemVoucherTransaction(voucher.code, student.id, 'grade-2', 'track-python');
    expect(result.success).toBe(false);
    expect(result.error).toBe('unit_not_allowed');
    expect(JSON.parse(getUserById(student.id)!.subscribed_unit_ids)).toEqual([]);
  });

  it('redeeming with the bundle id grants all four tracks when the voucher lists them', () => {
    const [voucher] = createVoucherBatch({
      count: 1,
      prefix: 'BND',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['track-python', 'track-javascript', 'track-html', 'track-scratch'],
      maxUses: 1,
    });
    const student = makeStudent('trk3@example.test');
    const result = redeemVoucherTransaction(
      voucher.code,
      student.id,
      'grade-2',
      'prog-bundle-all',
    );
    expect(result.success).toBe(true);
    expect(JSON.parse(getUserById(student.id)!.subscribed_unit_ids)).toEqual(
      expect.arrayContaining([
        'track-python',
        'track-javascript',
        'track-html',
        'track-scratch',
      ]),
    );
  });

  it('POST /api/subscription accepts requestedUnitId track-python (route regex)', async () => {
    const [voucher] = createVoucherBatch({
      count: 1,
      prefix: 'TRK',
      plan: 'unit',
      gradeId: 'grade-2',
      unitIds: ['unit-2', 'track-python'],
      maxUses: 1,
    });
    const student = makeStudent('trk4@example.test');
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
    const response = await postSubscription(
      new NextRequest('http://localhost:3000/api/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
          cookie: `${SESSION_COOKIE}=${token}`,
        },
        body: JSON.stringify({
          action: 'redeem',
          code: voucher.code,
          unitId: 'track-python',
        }),
      }),
    );
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.success).toBe(true);
  });
});
