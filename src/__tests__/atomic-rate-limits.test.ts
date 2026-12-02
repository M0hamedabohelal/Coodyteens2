import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as postSession } from '@/app/api/auth/session/route';
import { POST as postSubscription } from '@/app/api/subscription/route';
import { SESSION_COOKIE, signSession } from '@/lib/session';
import { createUser, resetTestDbForTesting } from '@/lib/server/db';

describe('atomic rate limits (2.2)', () => {
  const secret = 'atomic-rate-limit-test-secret-32-chars';
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  function loginRequest(email: string, password: string) {
    return new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        'x-forwarded-for': '203.0.113.7',
      },
      body: JSON.stringify({ action: 'login', email, password }),
    });
  }

  it('10 parallel failed logins: the 6th is rate-limited, not the 11th', async () => {
    createUser({
      name: 'طالب حد المحاولات',
      email: 'ratelimit@example.test',
      password: 'CorrectPass123!',
      gradeId: 'grade-2',
    });

    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        postSession(loginRequest('ratelimit@example.test', 'WrongPass123!')),
      ),
    );
    const statuses = results.map((r) => r.status);
    expect(statuses.filter((s) => s === 401)).toHaveLength(5);
    expect(statuses.filter((s) => s === 429)).toHaveLength(5);
  });

  it('10 parallel bad voucher codes: the 6th is rate-limited', async () => {
    const student = createUser({
      name: 'طالب فاوتشر',
      email: 'voucherlimit@example.test',
      password: 'CorrectPass123!',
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

    const redeemRequest = () =>
      new NextRequest('http://localhost:3000/api/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
          'x-forwarded-for': '203.0.113.8',
          cookie: `${SESSION_COOKIE}=${token}`,
        },
        body: JSON.stringify({ action: 'redeem', code: 'WRONG-CODE-123' }),
      });

    const results = await Promise.all(Array.from({ length: 10 }, () => postSubscription(redeemRequest())));
    const statuses = results.map((r) => r.status);
    expect(statuses.filter((s) => s === 400)).toHaveLength(5);
    expect(statuses.filter((s) => s === 429)).toHaveLength(5);
  });
});
