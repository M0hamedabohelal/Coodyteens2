import {
  POST as evaluateQuizRoute,
} from '@/app/api/curriculum/quiz/evaluate/route';
import { consumeRateLimits, getDb, resetTestDbForTesting } from '@/lib/server/db';
import { getQuizDefinition } from '@/lib/server/quizCatalog';
import { prepareQuizOptionOrder, verifyQuizOptionOrder } from '@/lib/server/quizOptionOrder';
import { SESSION_COOKIE, signSession } from '@/lib/session';
import { getQuizQuestions } from '@/lib/server/quizCatalog';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Quiz rate limiting (1.3)', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    process.env.ADMIN_PASSWORD = 'StrongAdminPassword#2026!';
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  function makeReq(
    url: string,
    options: {
      method?: string;
      body?: unknown;
      token?: string;
      headers?: Record<string, string>;
    } = {},
  ): NextRequest {
    const originalBody = options.body;
    const preparedBody =
      originalBody && typeof originalBody === 'object'
        ? { ...(originalBody as Record<string, unknown>) }
        : undefined;
    if (
      url.endsWith('/api/curriculum/quiz/evaluate') &&
      preparedBody &&
      typeof preparedBody.quizId === 'string' &&
      preparedBody.answers &&
      typeof preparedBody.answers === 'object' &&
      !('optionOrderToken' in preparedBody) &&
      Array.isArray(preparedBody.answers) === false
    ) {
      const quizId = preparedBody.quizId;
      const questions = getQuizQuestions(quizId);
      let userKey = 'anon:127.0.0.1';
      if (options.token) {
        try {
          const [payload] = options.token.split('.');
          userKey = JSON.parse(Buffer.from(payload, 'base64url').toString()).id;
        } catch {
          userKey = 'invalid-test-token';
        }
      }
      const prepared = prepareQuizOptionOrder(
        quizId,
        userKey,
        questions,
        typeof preparedBody.optionOrderToken === 'string' ? preparedBody.optionOrderToken : null,
      );
      const orders = verifyQuizOptionOrder(quizId, userKey, questions, prepared.optionOrderToken);
      if (orders) preparedBody.optionOrderToken = prepared.optionOrderToken;
      const displayAnswers: Record<string, number> = {};
      for (const [questionId, originalIndex] of Object.entries(
        preparedBody.answers as Record<string, number>,
      )) {
        const displayedIndex = orders?.[questionId]?.indexOf(originalIndex) ?? -1;
        displayAnswers[questionId] = displayedIndex >= 0 ? displayedIndex : originalIndex;
      }
      preparedBody.answers = displayAnswers;
    }
    const headers: Record<string, string> = {
      host: 'localhost:3000',
      origin: 'http://localhost:3000',
      'sec-fetch-site': 'same-origin',
      'sec-fetch-mode': 'cors',
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    };
    if (options.token) {
      headers.cookie = `${SESSION_COOKIE}=${options.token}`;
    }
    return new NextRequest(url, {
      method: options.method || (originalBody !== undefined ? 'POST' : 'GET'),
      body: originalBody !== undefined ? JSON.stringify(preparedBody || originalBody) : undefined,
      headers,
    });
  }

  it('1.3: IP bucket is enforced separately — 31 concurrent anonymous requests share one IP bucket', async () => {
    // Anonymous requests carry no per-user bucket, so only the IP bucket
    // (`quiz-eval:ip:127.0.0.1`) applies. u1-l2 is not a free preview, so the
    // first 30 pass the rate check and are then rejected 401 (unauthorized);
    // the 31st must be rejected 429 rate_limited before authorization.
    const firstQId = getQuizDefinition('u1-l2')!.questionIds[0];
    const outcomes = await Promise.all(
      Array.from({ length: 31 }, async () => {
        const res = await evaluateQuizRoute(
          makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
            body: { quizId: 'u1-l2', answers: { [firstQId]: 0 } },
          }),
        );
        return {
          status: res.status,
          body: res.status === 429 ? ((await res.json()) as { error?: string }) : null,
        };
      }),
    );

    expect(outcomes.filter((o) => o.status === 401)).toHaveLength(30);
    const limited = outcomes.filter((o) => o.status === 429);
    expect(limited).toHaveLength(1);
    expect(limited[0].body?.error).toBe('rate_limited');

    // Isolation proof: the same anonymous request from a *different* IP is
    // not rate-limited — the exhaustion was the 127.0.0.1 bucket, not global.
    process.env.TRUST_PROXY = 'vercel';
    const freshIpRes = await evaluateQuizRoute(
      makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
        headers: { 'x-forwarded-for': '203.0.113.99' },
        body: { quizId: 'u1-l2', answers: { [firstQId]: 0 } },
      }),
    );
    expect(freshIpRes.status).toBe(401);
  });

  it('1.3: per-user bucket is enforced separately — one user from 31 distinct IPs still hits the user limit', async () => {
    // Each request comes from a fresh IP (TRUST_PROXY=vercel honours
    // X-Forwarded-For), so no IP bucket ever exceeds 1 attempt. Only the
    // per-user bucket (`quiz-eval:user:<admin id>`) can fill — the 31st
    // concurrent evaluation must be 429 rate_limited.
    process.env.TRUST_PROXY = 'vercel';
    const adminToken = await signSession(
      {
        id: 'admin-admin@codyteens.com',
        email: 'admin@codyteens.com',
        role: 'admin',
        name: 'Admin',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    const firstQId = getQuizDefinition('u1-l1')!.questionIds[0];
    const outcomes = await Promise.all(
      Array.from({ length: 31 }, (_, i) =>
        evaluateQuizRoute(
          makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
            token: adminToken,
            headers: { 'x-forwarded-for': `10.0.1.${i + 1}` },
            body: { quizId: 'u1-l1', answers: { [firstQId]: 0 } },
          }),
        ).then(async (res) => ({
          status: res.status,
          body: res.status === 429 ? ((await res.json()) as { error?: string }) : null,
        })),
      ),
    );

    expect(outcomes.filter((o) => o.status === 200)).toHaveLength(30);
    const limited = outcomes.filter((o) => o.status === 429);
    expect(limited).toHaveLength(1);
    expect(limited[0].body?.error).toBe('rate_limited');

    // Isolation proof: a *different* user from a fresh IP is not limited.
    const otherAdminToken = await signSession(
      {
        id: 'admin-second@codyteens.com',
        email: 'admin@codyteens.com',
        role: 'admin',
        name: 'Admin 2',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    const freshUserRes = await evaluateQuizRoute(
      makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
        token: otherAdminToken,
        headers: { 'x-forwarded-for': '10.0.2.1' },
        body: { quizId: 'u1-l1', answers: { [firstQId]: 0 } },
      }),
    );
    expect(freshUserRes.status).toBe(200);
  });

  it('1.3: fixed-window reset_at semantics — reset_at is set once by the first attempt and never extended', () => {
    const key = 'quiz-eval:fixed-window-test';
    const windowSeconds = 15 * 60;
    const before = Math.floor(Date.now() / 1000);

    for (let i = 1; i <= 30; i++) {
      expect(
        consumeRateLimits([{ key, maxAttempts: 30, windowSeconds }]).allowed,
      ).toBe(true);
    }

    const row = getDb()
      .prepare('SELECT attempts, reset_at FROM rate_limits WHERE key = ?')
      .get(key) as { attempts: number; reset_at: number } | undefined;
    expect(row).toBeDefined();
    expect(row!.attempts).toBe(30);
    // Fixed window: reset_at was fixed at first consume (now + 900s) and was
    // not pushed forward by the 29 later consumes.
    expect(row!.reset_at).toBeGreaterThanOrEqual(before + windowSeconds);
    expect(row!.reset_at).toBeLessThanOrEqual(before + windowSeconds + 5);

    const denied = consumeRateLimits([{ key, maxAttempts: 30, windowSeconds }]);
    expect(denied.allowed).toBe(false);
    expect(denied.retryAfter).toBeGreaterThan(0);
    expect(denied.retryAfter).toBeLessThanOrEqual(windowSeconds);

    // A denied attempt must not extend the window either.
    const rowAfterDeny = getDb()
      .prepare('SELECT attempts, reset_at FROM rate_limits WHERE key = ?')
      .get(key) as { attempts: number; reset_at: number } | undefined;
    expect(rowAfterDeny!.reset_at).toBe(row!.reset_at);
    expect(rowAfterDeny!.attempts).toBe(30);

    // Once the window expires, the next attempt starts a fresh window.
    getDb()
      .prepare('UPDATE rate_limits SET reset_at = ? WHERE key = ?')
      .run(before - 1, key);
    expect(consumeRateLimits([{ key, maxAttempts: 30, windowSeconds }]).allowed).toBe(true);
    const freshRow = getDb()
      .prepare('SELECT attempts, reset_at FROM rate_limits WHERE key = ?')
      .get(key) as { attempts: number; reset_at: number } | undefined;
    expect(freshRow!.attempts).toBe(1);
    expect(freshRow!.reset_at).toBeGreaterThanOrEqual(
      Math.floor(Date.now() / 1000) + windowSeconds - 5,
    );
  });
});
