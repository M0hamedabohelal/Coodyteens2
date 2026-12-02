import { GET as getAdminDataRoute } from '@/app/api/admin/data/route';
import { POST as postAdminStudentsRoute } from '@/app/api/admin/students/route';
import { POST as changePasswordRoute } from '@/app/api/auth/password/route';
import { GET as getSessionRoute, POST as sessionRoute } from '@/app/api/auth/session/route';
import {
  POST as evaluateQuizRoute,
  MAX_QUIZ_ATTEMPTS,
} from '@/app/api/curriculum/quiz/evaluate/route';
import { POST as createOrderRoute } from '@/app/api/payments/orders/route';
import { GET as getProgressRoute } from '@/app/api/progress/route';
import { POST as syncProgressRoute } from '@/app/api/progress/sync/route';
import { mockCumulativeExams, mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import {
  isCumulativeExamLocked,
  isLessonLocked,
  isTopicCumulativeLocked,
  isTopicLocked,
  isUnitExamLocked,
  recordExamResult,
} from '@/features/progress/lib/progressRules';
import { sanitizeCachedDisplayProgress } from '@/features/progress/model/ProgressContext';
import {
  createUser,
  getQuizAttemptsForUser,
  recordQuizAttemptAndProgress,
  resetTestDbForTesting,
  updateStudentAdminControls,
} from '@/lib/server/db';
import { MASTER_QUIZ_BANK } from '@/lib/server/masterQuizBank';
import { getQuizDefinition, getQuizQuestions } from '@/lib/server/quizCatalog';
import { prepareQuizOptionOrder, verifyQuizOptionOrder } from '@/lib/server/quizOptionOrder';
import { SESSION_COOKIE, signSession } from '@/lib/session';
import type { ExamResult, StudentProgress } from '@/shared/types';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Phase 1 Security & Progress Integrity Hardening', () => {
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

  it('1.1: tampering localStorage cache with subscriptionType="term" and all completedLessons never unlocks locked content', () => {
    const tamperedCache = {
      selectedGradeId: 'grade-2',
      subscriptionType: 'term',
      subscribedUnitIds: ['unit-1', 'unit-2', 'unit-3', 'unit-4'],
      completedLessons: ['u1-l1', 'u1-l2', 'u1-l3', 'u1-l4'],
      completedUnitExams: ['unit-1', 'unit-2'],
      completedCumulativeExams: ['cum-exam-1-2'],
      completedTopics: ['py-top-1', 'py-top-2'],
      completedTopicCumulative: ['py-top-1'],
      examResults: { 'u1-l1': { quizId: 'u1-l1', passed: true, percentage: 100 } },
    };

    const hydratedGuest = sanitizeCachedDisplayProgress(tamperedCache, null);
    expect(hydratedGuest.subscriptionType).toBe('none');
    expect(hydratedGuest.subscribedUnitIds).toEqual([]);
    expect(hydratedGuest.completedLessons).toEqual([]);
    expect(isLessonLocked(hydratedGuest, 'u1-l2', 'unit-1', mockUnits)).toBe(true);
    expect(isUnitExamLocked(hydratedGuest, 'unit-1', mockUnits)).toBe(true);
    expect(isCumulativeExamLocked(hydratedGuest, 'cum-exam-1-2', mockCumulativeExams)).toBe(true);

    const hydratedFreeStudent = sanitizeCachedDisplayProgress(tamperedCache, {
      gradeId: 'grade-2',
      subscriptionType: 'none',
      subscribedUnitIds: [],
    });
    expect(hydratedFreeStudent.subscriptionType).toBe('none');
    expect(hydratedFreeStudent.completedLessons).toEqual([]);
    expect(isLessonLocked(hydratedFreeStudent, 'u1-l2', 'unit-1', mockUnits)).toBe(true);
  });

  it('1.1: GET /api/progress returns server state and POST /api/progress/sync rejects forged completions & grade-3', async () => {
    const student = createUser({
      name: 'طالب التقدم',
      email: `prog_${Date.now()}@example.com`,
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

    const getRes = await getProgressRoute(makeReq('http://localhost:3000/api/progress', { token }));
    expect(getRes.status).toBe(200);
    const getBody = await getRes.json();
    expect(getBody.progress.completedLessons).toEqual([]);
    expect(getBody.progress.subscriptionType).toBe('none');

    // Forged completedLessons or subscriptionType must be rejected
    const forgedRes = await syncProgressRoute(
      makeReq('http://localhost:3000/api/progress/sync', {
        method: 'POST',
        token,
        body: { completedLessons: ['u1-l1', 'u1-l2'], subscriptionType: 'term' },
      }),
    );
    expect(forgedRes.status).toBe(403);
    expect((await forgedRes.json()).error).toBe('server_verified_only');

    // Explicit grade-3 rejection (0.4)
    const grade3Res = await syncProgressRoute(
      makeReq('http://localhost:3000/api/progress/sync', {
        method: 'POST',
        token,
        body: { selectedGradeId: 'grade-3' },
      }),
    );
    expect(grade3Res.status).toBe(400);
    expect((await grade3Res.json()).error).toBe('invalid_grade_id');
  });

  it('1.2: empty quiz submission leaks zero correctOptionIndex, records attempts in DB, enforces max 3 attempts, and checks exact option bounds', async () => {
    const student = createUser({
      name: 'طالب المحاولات',
      email: `attempts_${Date.now()}@example.com`,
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

    const quiz = getQuizDefinition('u1-l1')!;
    const testOrderToken = prepareQuizOptionOrder(
      quiz.id,
      student.id,
      getQuizQuestions(quiz.id),
    ).optionOrderToken;
    const firstQId = quiz.questionIds[0];
    const validOptionCount = quiz.questionOptionCounts[firstQId];

    // Out-of-bounds option index (e.g. optionCount on a 4-option question) must be 400
    const oobRes = await evaluateQuizRoute(
      makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
        token,
        body: { quizId: 'u1-l1', answers: { [firstQId]: validOptionCount } },
      }),
    );
    expect(oobRes.status).toBe(400);

    // Attempt 1: empty answers -> 0 explanations revealed
    const emptyRes = await evaluateQuizRoute(
      makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
        token,
        body: { quizId: 'u1-l1', answers: {}, optionOrderToken: testOrderToken },
      }),
    );
    expect(emptyRes.status).toBe(200);
    const emptyBody = await emptyRes.json();
    expect(emptyBody.score).toBe(0);
    expect(Object.keys(emptyBody.explanations)).toHaveLength(0);
    expect(emptyBody.remainingAttempts).toBe(MAX_QUIZ_ATTEMPTS - 1);

    // Attempt 2: answer only 1 question -> reveals explanation only for that answered question
    const partialRes = await evaluateQuizRoute(
      makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
        token,
        body: {
          quizId: 'u1-l1',
          answers: { [firstQId]: 0 },
          optionOrderToken: testOrderToken,
        },
      }),
    );
    expect(partialRes.status).toBe(200);
    const partialBody = await partialRes.json();
    expect(Object.keys(partialBody.explanations)).toEqual([firstQId]);
    expect(partialBody.remainingAttempts).toBe(MAX_QUIZ_ATTEMPTS - 2);

    // Attempt 3: pass with full correct answers
    const fullAnswers: Record<string, number> = {};
    const sourceQuestions = getQuizQuestions(quiz.id);
    const optionOrders = verifyQuizOptionOrder(
      quiz.id,
      student.id,
      sourceQuestions,
      testOrderToken,
    )!;
    for (const qId of quiz.questionIds) {
      fullAnswers[qId] = optionOrders[qId].indexOf(MASTER_QUIZ_BANK[qId].correctOptionIndex);
    }
    const passRes = await evaluateQuizRoute(
      makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
        token,
        body: {
          quizId: 'u1-l1',
          answers: fullAnswers,
          optionOrderToken: testOrderToken,
        },
      }),
    );
    expect(passRes.status).toBe(200);
    const passBody = await passRes.json();
    expect(passBody.passed).toBe(true);
    expect(passBody.remainingAttempts).toBe(0);
    expect(passBody.progress.completedLessons).toContain('u1-l1');

    // Verify all 3 attempts were persisted in quiz_attempts table
    const attempts = getQuizAttemptsForUser(student.id, 'u1-l1');
    expect(attempts).toHaveLength(3);

    // Attempt 4 must be rejected with 429 max_attempts_exceeded
    const exceededRes = await evaluateQuizRoute(
      makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
        token,
        body: {
          quizId: 'u1-l1',
          answers: fullAnswers,
          optionOrderToken: testOrderToken,
        },
      }),
    );
    expect(exceededRes.status).toBe(429);
    const exceededBody = await exceededRes.json();
    expect(exceededBody.error).toBe('max_attempts_exceeded');
    expect(exceededBody.remainingAttempts).toBe(0);
  });

  it('1.3: rejects the 31st quiz evaluation request within 15 minutes atomically with 429', async () => {
    // 31 CONCURRENT authenticated evaluations (Promise.all). An admin token is
    // used deliberately: admins bypass the 3-attempts-per-quiz cap
    // (bypassAttemptLimit), so all 30 allowed requests genuinely reach grading
    // and return 200. A student token could not do this — only 4 quizzes are
    // free-preview and each caps at 3 attempts, so a student run would hit
    // 429 max_attempts_exceeded long before the rate limit, polluting the
    // count. Under concurrency exactly one request — whichever consumes the
    // 31st slot — must be rejected, so the assertions are count-based, not
    // positional: Promise.all preserves array order, not consumption order.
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
      Array.from({ length: 31 }, async () => {
        const res = await evaluateQuizRoute(
          makeReq('http://localhost:3000/api/curriculum/quiz/evaluate', {
            token: adminToken,
            body: { quizId: 'u1-l1', answers: { [firstQId]: 0 } },
          }),
        );
        return {
          status: res.status,
          retryAfter: res.headers.get('Retry-After'),
          body: res.status === 429 ? ((await res.json()) as { error?: string }) : null,
        };
      }),
    );

    expect(outcomes.filter((o) => o.status === 200)).toHaveLength(30);
    const limited = outcomes.filter((o) => o.status === 429);
    expect(limited).toHaveLength(1);
    expect(limited[0].body?.error).toBe('rate_limited');
    expect(limited[0].retryAfter).toBeTruthy();
    const retryAfterSeconds = Number(limited[0].retryAfter);
    expect(Number.isFinite(retryAfterSeconds)).toBe(true);
    expect(retryAfterSeconds).toBeGreaterThan(0);
    expect(retryAfterSeconds).toBeLessThanOrEqual(15 * 60);
    expect(outcomes.filter((o) => o.status !== 200 && o.status !== 429)).toHaveLength(0);
  });

  it('1.4: client locks fail closed on missing unit/lesson/language/exam and cumulative requires term', () => {
    const termProgress: StudentProgress = {
      selectedGradeId: 'grade-2',
      completedLessons: [],
      completedUnitExams: ['unit-1', 'unit-2'],
      completedCumulativeExams: [],
      completedTopics: ['py-top-1'],
      completedTopicCumulative: [],
      examResults: {},
      subscriptionType: 'term',
      subscribedUnitIds: ['unit-1', 'unit-2'],
    };

    expect(isLessonLocked(termProgress, 'missing-lesson', 'unit-1', mockUnits)).toBe(true);
    expect(isLessonLocked(termProgress, 'u1-l1', 'missing-unit', mockUnits)).toBe(true);
    expect(isUnitExamLocked(termProgress, 'missing-unit', mockUnits)).toBe(true);
    expect(isCumulativeExamLocked(termProgress, 'missing-exam', mockCumulativeExams)).toBe(true);
    expect(isTopicLocked(termProgress, 'missing-topic', 'python', mockProgrammingLanguages)).toBe(
      true,
    );
    expect(isTopicLocked(termProgress, 'py-top-1', 'missing-lang', mockProgrammingLanguages)).toBe(
      true,
    );
    expect(isTopicCumulativeLocked(termProgress, 'py-top-1')).toBe(true);
    expect(
      isTopicCumulativeLocked(termProgress, 'py-top-1', 'missing-lang', mockProgrammingLanguages),
    ).toBe(true);

    // Non-term subscriber cannot unlock cumulative exam even with unit exams completed
    const unitOnlyProgress: StudentProgress = {
      ...termProgress,
      subscriptionType: 'unit',
    };
    expect(isCumulativeExamLocked(unitOnlyProgress, 'cum-exam-1-2', mockCumulativeExams)).toBe(
      true,
    );
  });

  it('1.5: removed admin email is rejected immediately, password change invalidates old session, signup requires action="signup", and orders read live DB grade', async () => {
    // 1. Admin email removed from ADMIN_EMAILS -> rejected on /api/admin/data and /api/auth/session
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
    const adminOk = await getAdminDataRoute(
      makeReq('http://localhost:3000/api/admin/data', { token: adminToken }),
    );
    expect(adminOk.status).toBe(200);

    process.env.ADMIN_EMAILS = 'other-admin@codyteens.com';
    const adminDenied = await getAdminDataRoute(
      makeReq('http://localhost:3000/api/admin/data', { token: adminToken }),
    );
    expect(adminDenied.status).toBe(403);
    const sessionAfterRevoke = await getSessionRoute(
      makeReq('http://localhost:3000/api/auth/session', { token: adminToken }),
    );
    expect((await sessionAfterRevoke.json()).user).toBeNull();

    // 2. Sending `name` without `action: 'signup'` does NOT register an account
    const accidentalLoginRes = await sessionRoute(
      makeReq('http://localhost:3000/api/auth/session', {
        body: {
          name: 'مستخدم لم يحدد signup',
          email: 'nosignup@example.com',
          password: 'ValidPassword123!',
          gradeId: 'grade-1',
        },
      }),
    );
    expect(accidentalLoginRes.status).toBe(401);

    // 3. Explicit signup, password change invalidates old token immediately
    const student = createUser({
      name: 'سيف الدين',
      email: `pw_${Date.now()}@example.com`,
      password: 'OldPassword123!',
      gradeId: 'grade-1',
    });
    const oldToken = await signSession(
      {
        id: student.id,
        email: student.email,
        role: 'student',
        name: student.name,
        gradeId: 'grade-1',
        sessionVersion: student.session_version,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    const pwChangeRes = await changePasswordRoute(
      makeReq('http://localhost:3000/api/auth/password', {
        token: oldToken,
        body: { currentPassword: 'OldPassword123!', newPassword: 'NewPassword456!' },
      }),
    );
    expect(pwChangeRes.status).toBe(200);

    // Old token must immediately fail on /api/progress and /api/auth/session
    const oldProgressRes = await getProgressRoute(
      makeReq('http://localhost:3000/api/progress', { token: oldToken }),
    );
    expect(oldProgressRes.status).toBe(401);
    const oldSessionRes = await getSessionRoute(
      makeReq('http://localhost:3000/api/auth/session', { token: oldToken }),
    );
    expect((await oldSessionRes.json()).user).toBeNull();

    // 4. Orders route reads live DB gradeId (even if stale cookie had grade-1 while DB was updated to grade-2)
    process.env.PAYMOB_API_KEY = 'pm_key';
    process.env.PAYMOB_HMAC_SECRET = 'pm_hmac';
    process.env.PAYMOB_IFRAME_ID = '12345';
    process.env.PAYMOB_INTEGRATION_ID = '67890';
    updateStudentAdminControls(student.id, { gradeId: 'grade-2' });

    const newLoginRes = await sessionRoute(
      makeReq('http://localhost:3000/api/auth/session', {
        body: { action: 'login', email: student.email, password: 'NewPassword456!' },
      }),
    );
    expect(newLoginRes.status).toBe(200);
    const setCookieHeader = newLoginRes.headers.get('set-cookie') || '';
    const newTokenMatch = setCookieHeader.match(/codyteens_session=([^;]+)/);
    expect(newTokenMatch).toBeTruthy();

    // Forge a valid token carrying stale gradeId='grade-1' (e.g. before admin moved student to grade-2)
    const staleGradeToken = await signSession(
      {
        id: student.id,
        email: student.email,
        role: 'student',
        name: student.name,
        gradeId: 'grade-1',
        sessionVersion: 2,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    const orderRes = await createOrderRoute(
      makeReq('http://localhost:3000/api/payments/orders', {
        token: staleGradeToken,
        body: { provider: 'paymob', plan: 'term' },
      }),
    );
    expect(orderRes.status).toBe(201);
    const orderBody = await orderRes.json();
    // Grade 2 full term is 240 EGP (24000 piasters), whereas Grade 1 is 200 EGP (20000 piasters)
    expect(orderBody.order.amountPiasters).toBe(24000);

    // 5. Admin student creation explicitly rejects grade-3
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    const grade3StudentRes = await postAdminStudentsRoute(
      makeReq('http://localhost:3000/api/admin/students', {
        token: adminToken,
        body: {
          name: 'طالب صف مرفوض',
          email: `g3_${Date.now()}@example.com`,
          gradeId: 'grade-3',
        },
      }),
    );
    expect(grade3StudentRes.status).toBe(400);
    expect((await grade3StudentRes.json()).error).toBe('invalid_grade_id');
  });

  it('1.6: server progress keeps the best quiz result across attempts', () => {
    const student = createUser({
      name: 'طالب أفضل نتيجة',
      email: `best_score_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    const baseResult: ExamResult = {
      quizId: 'best-score-test',
      title: 'اختبار أفضل نتيجة',
      type: 'lesson',
      score: 9,
      totalQuestions: 10,
      percentage: 90,
      passed: true,
      date: '2026-12-01 10:00',
      answers: {},
    };

    const passingAttempt = recordQuizAttemptAndProgress({
      attemptUserId: student.id,
      progressUserId: student.id,
      result: baseResult,
      maxAttempts: 5,
    });
    expect(passingAttempt.allowed).toBe(true);
    if (!passingAttempt.allowed) throw new Error('Expected first quiz attempt to be allowed');
    expect(passingAttempt.progress?.examResults['best-score-test'].percentage).toBe(90);

    const failedAttempt = recordQuizAttemptAndProgress({
      attemptUserId: student.id,
      progressUserId: student.id,
      result: {
        ...baseResult,
        score: 2,
        percentage: 20,
        passed: false,
        date: '2026-12-01 10:05',
      },
      maxAttempts: 5,
    });
    expect(failedAttempt.allowed).toBe(true);
    if (!failedAttempt.allowed) throw new Error('Expected failed retry to be allowed');
    expect(failedAttempt.progress?.examResults['best-score-test']).toMatchObject({
      score: 9,
      percentage: 90,
      passed: true,
    });
    expect(failedAttempt.progress?.completedLessons).toContain('best-score-test');

    const lowerPassingAttempt = recordQuizAttemptAndProgress({
      attemptUserId: student.id,
      progressUserId: student.id,
      result: {
        ...baseResult,
        score: 7,
        percentage: 70,
        date: '2026-12-01 10:10',
      },
      maxAttempts: 5,
    });
    expect(lowerPassingAttempt.allowed).toBe(true);
    if (!lowerPassingAttempt.allowed) throw new Error('Expected passing retry to be allowed');
    expect(lowerPassingAttempt.progress?.examResults['best-score-test'].percentage).toBe(90);
  });

  it('1.6: recordExamResult retains best score and never overwrites a passing result with a failing attempt', () => {
    const initial: StudentProgress = {
      selectedGradeId: 'grade-2',
      completedLessons: [],
      completedUnitExams: [],
      completedCumulativeExams: [],
      completedTopics: [],
      completedTopicCumulative: [],
      examResults: {},
    };

    const pass90: ExamResult = {
      quizId: 'u1-l1',
      title: 'درس 1',
      type: 'lesson',
      score: 9,
      totalQuestions: 10,
      percentage: 90,
      passed: true,
      date: '2026-12-01 10:00',
      answers: {},
    };
    const fail20: ExamResult = {
      ...pass90,
      score: 2,
      percentage: 20,
      passed: false,
      date: '2026-12-01 10:05',
    };
    const pass70: ExamResult = {
      ...pass90,
      score: 7,
      percentage: 70,
      passed: true,
      date: '2026-12-01 10:10',
    };

    let state = recordExamResult(initial, pass90);
    expect(state.completedLessons).toContain('u1-l1');
    expect(state.examResults['u1-l1'].percentage).toBe(90);

    // Failing retry must NOT overwrite pass or lower percentage
    state = recordExamResult(state, fail20);
    expect(state.examResults['u1-l1'].passed).toBe(true);
    expect(state.examResults['u1-l1'].percentage).toBe(90);
    expect(state.completedLessons).toContain('u1-l1');

    // Lower passing score must NOT downgrade higher passing score
    state = recordExamResult(state, pass70);
    expect(state.examResults['u1-l1'].percentage).toBe(90);
  });
});
