import { describe, it, expect, beforeAll } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/curriculum/quiz/evaluate/route';
import { signSession, SESSION_COOKIE } from '@/lib/session';
import {
  createUser,
  updateUserSubscription,
  setUserProgressForTesting,
  resetTestDbForTesting,
} from '@/lib/server/db';
import { getQuizDefinition, getQuizQuestions } from '@/lib/server/quizCatalog';
import { prepareQuizOptionOrder, verifyQuizOptionOrder } from '@/lib/server/quizOptionOrder';
import { MASTER_QUIZ_BANK } from '@/lib/server/masterQuizBank';
import { setActiveSemester } from '@/lib/server/academicTermStore';

describe('Quiz Authorization & Security Matrix (P0-A / P0-1 / P1-2)', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  process.env.SESSION_SECRET = secret;
  process.env.ADMIN_EMAILS = 'admin@codyteens.com';

  let freeUserToken: string;
  let unit1UserToken: string;
  let unit1UserId: string;
  let termUserToken: string;
  let termUserId: string;
  let adminToken: string;

  beforeAll(async () => {
    resetTestDbForTesting();
    process.env.SESSION_SECRET = secret;
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';

    // 1. Create Free Student
    const freeUser = createUser({
      name: 'طالب مجاني',
      email: `free_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      role: 'student',
      gradeId: 'grade-2',
    });
    freeUserToken = await signSession(
      {
        id: freeUser.id,
        email: freeUser.email,
        role: 'student',
        name: freeUser.name,
        gradeId: freeUser.grade_id,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    // 2. Create Unit-1 Subscriber Student
    const unit1User = createUser({
      name: 'طالب وحدة 1',
      email: `unit1_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      role: 'student',
      gradeId: 'grade-2',
    });
    unit1UserId = unit1User.id;
    updateUserSubscription(unit1User.id, 'unit', ['unit-1']);
    unit1UserToken = await signSession(
      {
        id: unit1User.id,
        email: unit1User.email,
        role: 'student',
        name: unit1User.name,
        gradeId: unit1User.grade_id,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    // 3. Create Full Term Subscriber Student
    const termUser = createUser({
      name: 'طالب ترم كامل',
      email: `term_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      role: 'student',
      gradeId: 'grade-2',
    });
    termUserId = termUser.id;
    updateUserSubscription(termUser.id, 'term', []);
    termUserToken = await signSession(
      {
        id: termUser.id,
        email: termUser.email,
        role: 'student',
        name: termUser.name,
        gradeId: termUser.grade_id,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    // 4. Create Admin Session
    adminToken = await signSession(
      {
        id: 'admin-main',
        email: 'admin@codyteens.com',
        role: 'admin',
        name: 'مشرف النظام',
        gradeId: 'grade-2',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
  });

  function makeRequest(body: Record<string, unknown>, token?: string): NextRequest {
    if (
      typeof body.quizId === 'string' &&
      !('optionOrderToken' in body) &&
      body.answers &&
      typeof body.answers === 'object' &&
      !Array.isArray(body.answers) &&
      Object.keys(body.answers).length > 0
    ) {
      const quizId = body.quizId;
      const questions = getQuizQuestions(quizId);
      let userKey = 'anon:127.0.0.1';
      if (token) {
        try {
          const [payload] = token.split('.');
          userKey = JSON.parse(Buffer.from(payload, 'base64url').toString()).id;
        } catch {
          userKey = 'invalid-test-token';
        }
      }
      const prepared = prepareQuizOptionOrder(quizId, userKey, questions);
      const orders = verifyQuizOptionOrder(quizId, userKey, questions, prepared.optionOrderToken);
      const displayAnswers: Record<string, number> = {};
      for (const [questionId, originalIndex] of Object.entries(
        body.answers as Record<string, number>,
      )) {
        const displayedIndex = orders?.[questionId]?.indexOf(originalIndex) ?? -1;
        displayAnswers[questionId] = displayedIndex >= 0 ? displayedIndex : originalIndex;
      }
      body.answers = displayAnswers;
      body.optionOrderToken = prepared.optionOrderToken;
    }
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      host: 'localhost:3000',
    };
    if (token) {
      headers.cookie = `${SESSION_COOKIE}=${token}`;
    }
    return new NextRequest('http://localhost:3000/api/curriculum/quiz/evaluate', {
      method: 'POST',
      body: JSON.stringify(body),
      headers,
    });
  }

  it('Case 1a: Anonymous student can evaluate free preview g1-u1-l1 with its 3 questions only -> 200 + exactly 3 explanations', async () => {
    const quiz = getQuizDefinition('g1-u1-l1');
    expect(quiz).toBeDefined();
    const answers: Record<string, number> = {};
    quiz!.questionIds.forEach((qId) => {
      answers[qId] = 0;
    });

    const res = await POST(await makeRequest({ quizId: 'g1-u1-l1', answers }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.totalQuestions).toBe(quiz!.questionIds.length);
    expect(Object.keys(body.explanations).length).toBe(quiz!.questionIds.length);
    expect(body.quizId).toBe('g1-u1-l1');
  });

  it('Case 1b: Anonymous student sending all 113 question keys to g1-u1-l1 is rejected -> 400', async () => {
    const allAnswers: Record<string, number> = {};
    Object.keys(MASTER_QUIZ_BANK).forEach((qId) => {
      allAnswers[qId] = 0;
    });

    const res = await POST(await makeRequest({ quizId: 'g1-u1-l1', answers: allAnswers }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe('invalid_payload');
  });

  it('Case 2: Anonymous student evaluating paid lesson g1-u1-l2 -> 401', async () => {
    const quiz = getQuizDefinition('g1-u1-l2')!;
    const answers = { [quiz.questionIds[0]]: 0 };
    const res = await POST(await makeRequest({ quizId: 'g1-u1-l2', answers }));
    expect(res.status).toBe(401);
  });

  it('Case 3: Registered free student evaluating paid lesson u1-l2 -> 403', async () => {
    const quiz = getQuizDefinition('u1-l2')!;
    const answers = { [quiz.questionIds[0]]: 0 };
    const res = await POST(await makeRequest({ quizId: 'u1-l2', answers }, freeUserToken));
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('subscription_required');
  });

  it('Case 3b: Unit-1 subscriber evaluating u1-l2 (in unit-1) requires u1-l1 completed -> 403 then 200', async () => {
    const quiz = getQuizDefinition('u1-l2')!;
    const answers: Record<string, number> = {};
    quiz.questionIds.forEach((qId) => {
      answers[qId] = 0;
    });
    const blockedRes = await POST(await makeRequest({ quizId: 'u1-l2', answers }, unit1UserToken));
    expect(blockedRes.status).toBe(403);

    setUserProgressForTesting(unit1UserId, { completedLessons: ['u1-l1'] });
    const res = await POST(await makeRequest({ quizId: 'u1-l2', answers }, unit1UserToken));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.score).toBeDefined();
  });

  it('Case 4: Unit-1 subscriber evaluating unit-2 exam (unit-2) -> 403', async () => {
    const quiz = getQuizDefinition('unit-2')!;
    const answers = { [quiz.questionIds[0]]: 0 };
    const res = await POST(await makeRequest({ quizId: 'unit-2', answers }, unit1UserToken));
    expect(res.status).toBe(403);
  });

  it('Case 5: Unit-1 subscriber evaluating unit-1 exam requires all unit-1 lessons -> 200', async () => {
    const quiz = getQuizDefinition('unit-1')!;
    const answers: Record<string, number> = {};
    quiz.questionIds.forEach((qId) => {
      answers[qId] = 0;
    });
    setUserProgressForTesting(unit1UserId, {
      completedLessons: ['u1-l1', 'u1-l2', 'u1-l3', 'u1-l4'],
    });
    const res = await POST(await makeRequest({ quizId: 'unit-1', answers }, unit1UserToken));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.totalQuestions).toBe(quiz.questionIds.length);
  });

  it('Case 6: Unit-1 subscriber evaluating cumulative exam cum-exam-1-2 -> 403', async () => {
    const quiz = getQuizDefinition('cum-exam-1-2')!;
    const answers = { [quiz.questionIds[0]]: 0 };
    const res = await POST(await makeRequest({ quizId: 'cum-exam-1-2', answers }, unit1UserToken));
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('subscription_required');
  });

  it('Case 7: Term subscriber evaluating cumulative exam cum-exam-1-2 requires unit exams -> 200', async () => {
    const quiz = getQuizDefinition('cum-exam-1-2')!;
    const answers: Record<string, number> = {};
    quiz.questionIds.forEach((qId) => {
      answers[qId] = 0;
    });
    setUserProgressForTesting(termUserId, {
      completedUnitExams: ['unit-1', 'unit-2'],
    });
    const res = await POST(await makeRequest({ quizId: 'cum-exam-1-2', answers }, termUserToken));
    expect(res.status).toBe(200);
  });

  it('Case 8: Free or unit subscriber evaluating topic cumulative cum-py-top-1 -> 403', async () => {
    const quiz = getQuizDefinition('cum-py-top-1')!;
    const answers = { [quiz.questionIds[0]]: 0 };
    const res = await POST(await makeRequest({ quizId: 'cum-py-top-1', answers }, unit1UserToken));
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('subscription_required');
  });

  it('Case 9: Term subscriber evaluating topic cumulative cum-py-top-1 requires py-top-1 -> 200', async () => {
    const quiz = getQuizDefinition('cum-py-top-1')!;
    const answers: Record<string, number> = {};
    quiz.questionIds.forEach((qId) => {
      answers[qId] = 0;
    });
    setUserProgressForTesting(termUserId, {
      completedTopics: ['py-top-1'],
    });
    const res = await POST(await makeRequest({ quizId: 'cum-py-top-1', answers }, termUserToken));
    expect(res.status).toBe(200);
  });

  it('Case 10: Unknown quizId -> 404', async () => {
    const res = await POST(
      await makeRequest({ quizId: 'non-existent-quiz', answers: { q1: 1 } }, termUserToken),
    );
    expect(res.status).toBe(404);
  });

  it('Case 11: Question key from another quiz -> 400 invalid_answer_key', async () => {
    const res = await POST(
      await makeRequest(
        {
          quizId: 'u1-l1',
          answers: { 'q-alien-key-from-unit-4': 0 },
        },
        termUserToken,
      ),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe('invalid_answer_key');
  });

  it('Case 12: Answer value 99 or negative -> 400', async () => {
    const quiz = getQuizDefinition('u1-l1')!;
    const res1 = await POST(
      await makeRequest({ quizId: 'u1-l1', answers: { [quiz.questionIds[0]]: 99 } }, termUserToken),
    );
    expect(res1.status).toBe(400);

    const res2 = await POST(
      await makeRequest({ quizId: 'u1-l1', answers: { [quiz.questionIds[0]]: -1 } }, termUserToken),
    );
    expect(res2.status).toBe(400);
  });

  it('Case 13: Quiz of 3 questions where only 2 answers sent -> totalQuestions=3 and missing question is marked wrong', async () => {
    const quiz = getQuizDefinition('u1-l1')!;
    expect(quiz.questionIds.length).toBe(3);
    const q1 = quiz.questionIds[0];
    const q2 = quiz.questionIds[1];
    const correct0 = MASTER_QUIZ_BANK[q1].correctOptionIndex;
    const correct1 = MASTER_QUIZ_BANK[q2].correctOptionIndex;

    const res = await POST(
      await makeRequest(
        {
          quizId: 'u1-l1',
          answers: {
            [q1]: correct0,
            [q2]: correct1,
          },
        },
        termUserToken,
      ),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.totalQuestions).toBe(3);
    expect(body.score).toBe(2);
    expect(body.percentage).toBe(67);
  });

  it('Case 14: Admin can evaluate any quiz type -> 200', async () => {
    // 1. Paid lesson
    const l2 = getQuizDefinition('u1-l2')!;
    const res1 = await POST(
      await makeRequest({ quizId: 'u1-l2', answers: { [l2.questionIds[0]]: 0 } }, adminToken),
    );
    expect(res1.status).toBe(200);

    // 2. Cumulative exam
    const cum = getQuizDefinition('cum-exam-1-2')!;
    const res2 = await POST(
      await makeRequest(
        { quizId: 'cum-exam-1-2', answers: { [cum.questionIds[0]]: 0 } },
        adminToken,
      ),
    );
    expect(res2.status).toBe(200);

    // 3. Topic cumulative
    const topCum = getQuizDefinition('cum-py-top-1')!;
    const res3 = await POST(
      await makeRequest(
        { quizId: 'cum-py-top-1', answers: { [topCum.questionIds[0]]: 0 } },
        adminToken,
      ),
    );
    expect(res3.status).toBe(200);
  });

  it('Case 15: Grade 1 Term 2 quizzes are locked (403 term_locked) during Term 1 even for term subscribers, and unlock in Term 2', async () => {
    const g1TermUser = createUser({
      name: 'طالب أولى ثانوي ترم',
      email: `g1_term_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      role: 'student',
      gradeId: 'grade-1',
    });
    updateUserSubscription(g1TermUser.id, 'term', ['g1-unit-1', 'g1-unit-2']);
    setUserProgressForTesting(g1TermUser.id, {
      completedUnitExams: ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4'],
    });
    const g1Token = await signSession(
      {
        id: g1TermUser.id,
        email: g1TermUser.email,
        role: 'student',
        name: g1TermUser.name,
        gradeId: 'grade-1',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    setActiveSemester('sem-1');

    // Term 1 cumulative after Unit 1 is allowed
    const cumU1 = getQuizDefinition('cum-exam-g1-u1')!;
    const resU1 = await POST(
      await makeRequest(
        { quizId: 'cum-exam-g1-u1', answers: { [cumU1.questionIds[0]]: 0 } },
        g1Token,
      ),
    );
    expect(resU1.status).toBe(200);

    // Term 2 lesson, unit exam, and cumulative exams are blocked with 403 term_locked
    for (const term2Id of ['g1-u3-l1', 'g1-unit-3', 'cum-exam-g1-u3', 'cum-exam-g1-final']) {
      const qDef = getQuizDefinition(term2Id)!;
      const res = await POST(
        await makeRequest({ quizId: term2Id, answers: { [qDef.questionIds[0]]: 0 } }, g1Token),
      );
      expect(res.status).toBe(403);
      const body = await res.json();
      expect(body.error).toBe('term_locked');
    }

    // Switching to Term 2 unlocks them for term subscribers
    setActiveSemester('sem-2');
    const resU3Unlocked = await POST(
      await makeRequest(
        {
          quizId: 'cum-exam-g1-u3',
          answers: { [getQuizDefinition('cum-exam-g1-u3')!.questionIds[0]]: 0 },
        },
        g1Token,
      ),
    );
    expect(resU3Unlocked.status).toBe(200);

    // Reset back to sem-1
    setActiveSemester('sem-1');
  });

  it('Case 16: Topic 1 (topic.order === 1) quizzes py-top-1 and js-top-1 are free preview while topic 2 requires subscription', async () => {
    for (const freeTopicId of ['py-top-1', 'js-top-1']) {
      const quiz = getQuizDefinition(freeTopicId)!;
      const answers = { [quiz.questionIds[0]]: 0 };

      const anonRes = await POST(await makeRequest({ quizId: freeTopicId, answers }));
      expect(anonRes.status).toBe(200);

      const freeStudentRes = await POST(
        await makeRequest({ quizId: freeTopicId, answers }, freeUserToken),
      );
      expect(freeStudentRes.status).toBe(200);
    }

    const paidTopic = getQuizDefinition('py-top-2')!;
    const paidRes = await POST(
      await makeRequest(
        { quizId: 'py-top-2', answers: { [paidTopic.questionIds[0]]: 0 } },
        freeUserToken,
      ),
    );
    expect(paidRes.status).toBe(403);
    expect((await paidRes.json()).error).toBe('subscription_required');
  });
});
