export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  consumeRateLimits,
  countQuizAttempts,
  getUserProgress,
  recordQuizAttemptAndProgress,
} from '@/lib/server/db';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { validateOrigin, getClientIp } from '@/lib/server/security';
import { evaluateQuizSubmission } from '@/lib/server/masterQuizBank';
import {
  getQuizDefinition,
  getQuizQuestions,
  authorizeQuiz,
  type UserAuthContext,
} from '@/lib/server/quizCatalog';
import { mapDisplayAnswersToOriginal, verifyQuizOptionOrder } from '@/lib/server/quizOptionOrder';
import { getActiveSemester } from '@/lib/server/academicTermStore';
import { getAccessControlPolicy } from '@/lib/server/accessControlStore';

export const MAX_QUIZ_ATTEMPTS = 3;

export async function POST(request: NextRequest) {
  // 1. CSRF Protection
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  // 2. Parse request
  let body: {
    quizId?: string;
    answers?: Record<string, number>;
    optionOrderToken?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
      { status: 400 },
    );
  }

  const { quizId, answers, optionOrderToken } = body;
  if (
    !quizId ||
    typeof quizId !== 'string' ||
    !answers ||
    typeof answers !== 'object' ||
    Array.isArray(answers)
  ) {
    return NextResponse.json(
      { error: 'invalid_payload', message: 'معرف الاختبار أو الإجابات مفقودة أو غير صالحة.' },
      { status: 400 },
    );
  }

  const cleanQuizId = quizId.trim();

  // 3. Resolve Quiz Definition from server-side catalog
  const quiz = getQuizDefinition(cleanQuizId);
  if (!quiz) {
    return NextResponse.json(
      { error: 'not_found', message: 'الاختبار غير موجود.' },
      { status: 404 },
    );
  }

  // 4. Validate answer keys and exact per-question option ranges strictly
  const answerKeys = Object.keys(answers);
  if (answerKeys.length > quiz.questionIds.length) {
    return NextResponse.json(
      { error: 'invalid_payload', message: 'عدد الإجابات أكبر من عدد أسئلة هذا الاختبار.' },
      { status: 400 },
    );
  }

  for (const qId of answerKeys) {
    if (!quiz.questionIds.includes(qId)) {
      return NextResponse.json(
        { error: 'invalid_answer_key', message: `مفتاح الإجابة (${qId}) غير صالح لهذا الاختبار.` },
        { status: 400 },
      );
    }
    const val = answers[qId];
    const optionCount = quiz.questionOptionCounts[qId] ?? 0;
    if (typeof val !== 'number' || !Number.isInteger(val) || val < 0 || val >= optionCount) {
      return NextResponse.json(
        { error: 'invalid_payload', message: `قيمة الإجابة للسؤال (${qId}) غير صالحة.` },
        { status: 400 },
      );
    }
  }

  // 5. Entitlement & Authorization Check (checks admin role before student DB lookup)
  const auth = await resolveAuthenticatedSession(request);

  let userContext: UserAuthContext | null = null;
  if (auth?.kind === 'admin') {
    userContext = {
      id: auth.payload.id,
      email: auth.payload.email,
      role: 'admin',
    };
  } else if (auth?.kind === 'student') {
    userContext = {
      id: auth.user.id,
      email: auth.user.email,
      role: auth.user.role,
      subscription_type: auth.user.subscription_type,
      subscribed_unit_ids: auth.user.subscribed_unit_ids,
    };
  }

  const clientIp = getClientIp(request);

  // Pre-authorization IP flood gate: the IP bucket is checked and consumed
  // for every request, before authorization, so anonymous flooding from one
  // IP is stopped at 30 evaluations / 15 min. The per-user bucket below is
  // consumed only after authorization, so rejected requests do not burn a
  // signed-in user's own allowance.
  const ipRateResult = consumeRateLimits([
    { key: `quiz-eval:ip:${clientIp}`, maxAttempts: 30, windowSeconds: 15 * 60 },
  ]);
  if (!ipRateResult.allowed) {
    const retryAfter = Math.max(1, ipRateResult.retryAfter || 60);
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: `تم تجاوز الحد المسموح لطلبات التصحيح. يرجى الانتظار ${Math.ceil(retryAfter / 60)} دقيقة.`,
      },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  const activeSemester = getActiveSemester();
  const accessPolicy = getAccessControlPolicy();
  const serverProgress = auth?.kind === 'student' ? getUserProgress(auth.user.id) : null;
  const authResult = authorizeQuiz(userContext, quiz, activeSemester, accessPolicy, serverProgress);
  if (!authResult.allowed) {
    return NextResponse.json(
      { error: authResult.error || 'forbidden', message: authResult.message },
      { status: authResult.status },
    );
  }

  // Verify ordering before applying the grading rate limit to prevent token abuse.
  if (typeof optionOrderToken !== 'string' || !optionOrderToken) {
    return NextResponse.json({ error: 'invalid_option_order' }, { status: 400 });
  }
  const optionQuestions = getQuizQuestions(quiz.id);
  const userKey = userContext?.id || `anon:${clientIp}`;
  const optionOrders = verifyQuizOptionOrder(quiz.id, userKey, optionQuestions, optionOrderToken);
  if (!optionOrders) {
    return NextResponse.json({ error: 'invalid_option_order' }, { status: 400 });
  }
  const originalAnswers = mapDisplayAnswersToOriginal(answers, optionQuestions, optionOrders);
  if (!originalAnswers) {
    return NextResponse.json({ error: 'invalid_option_order' }, { status: 400 });
  }

  const isAdmin = userContext?.role === 'admin';
  const attemptUserId = userContext ? userContext.id : `anon:${clientIp}`;
  if (!isAdmin && countQuizAttempts(attemptUserId, quiz.id) >= MAX_QUIZ_ATTEMPTS) {
    return NextResponse.json(
      {
        error: 'max_attempts_exceeded',
        remainingAttempts: 0,
        maxAttempts: MAX_QUIZ_ATTEMPTS,
        message: `لقد استنفدت الحد الأقصى للمحاولات المسموحة لهذا الاختبار (${MAX_QUIZ_ATTEMPTS} محاولات).`,
      },
      { status: 429 },
    );
  }

  // Per-user rate limiting is consumed only now — after authorization,
  // token verification, and the attempt-cap check — so requests that would
  // be rejected 401/403/400 do not burn one of the user's 30 grading
  // attempts. (The shared IP bucket was already consumed above, before
  // authorization, as the anonymous flood gate.)
  const rateChecks = userContext
    ? [{ key: `quiz-eval:user:${userContext.id}`, maxAttempts: 30, windowSeconds: 15 * 60 }]
    : [];
  const rateResult = consumeRateLimits(rateChecks);
  if (!rateResult.allowed) {
    const retryAfter = Math.max(1, rateResult.retryAfter || 60);
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: `تم تجاوز الحد المسموح لطلبات التصحيح. يرجى الانتظار ${Math.ceil(retryAfter / 60)} دقيقة.`,
      },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  // 6. Secure Server-Side Grading
  const passingScorePercentage = quiz.kind === 'cumulative_exam' ? 70 : 60;
  const evaluation = evaluateQuizSubmission(
    originalAnswers,
    quiz.questionIds,
    passingScorePercentage,
  );

  const now = new Date();
  const formattedDate = `${now.getFullYear()}-${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now
    .getHours()
    .toString()
    .padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  // 7. Atomically record attempt in SQLite and update student progress before responding
  const recorded = recordQuizAttemptAndProgress({
    attemptUserId,
    progressUserId: auth?.kind === 'student' ? auth.user.id : null,
    maxAttempts: MAX_QUIZ_ATTEMPTS,
    bypassAttemptLimit: isAdmin,
    result: {
      quizId: quiz.id,
      title: quiz.id,
      type: quiz.kind,
      score: evaluation.score,
      totalQuestions: evaluation.totalQuestions,
      percentage: evaluation.percentage,
      passed: evaluation.passed,
      passingScorePercentage: evaluation.passingScorePercentage,
      date: formattedDate,
      answers: originalAnswers,
    },
  });

  if (!recorded.allowed) {
    return NextResponse.json(
      {
        error: 'max_attempts_exceeded',
        remainingAttempts: 0,
        maxAttempts: MAX_QUIZ_ATTEMPTS,
        message: `لقد استنفدت الحد الأقصى للمحاولات المسموحة لهذا الاختبار (${MAX_QUIZ_ATTEMPTS} محاولات).`,
      },
      { status: 429 },
    );
  }

  // The answer key is revealed only on a pass or on the last allowed
  // attempt (remainingAttempts === 0). Before that, each explanation carries
  // only `isCorrect`, so a student cannot harvest the full key from an
  // early attempt and score 100% on the next one. Admins (who bypass the
  // attempt cap) always see the key for review purposes.
  const revealAnswers =
    evaluation.passed || recorded.remainingAttempts === 0 || isAdmin;
  const displayExplanations = Object.fromEntries(
    Object.entries(evaluation.explanations).map(([questionId, explanation]) => [
      questionId,
      revealAnswers
        ? {
            ...explanation,
            correctOptionIndex:
              typeof explanation.correctOptionIndex === 'number'
                ? (optionOrders[questionId]?.indexOf(explanation.correctOptionIndex) ??
                  explanation.correctOptionIndex)
                : undefined,
          }
        : { isCorrect: explanation.isCorrect },
    ]),
  );

  // The response carries no `answers` field: the server-graded answers are
  // in original option order, while the client reviews display-order
  // answers it already holds — echoing the original-order map back only
  // invited the review list to compare the two orders against each other.
  return NextResponse.json({
    quizId: quiz.id,
    type: quiz.kind,
    score: evaluation.score,
    totalQuestions: evaluation.totalQuestions,
    percentage: evaluation.percentage,
    passed: evaluation.passed,
    passingScorePercentage: evaluation.passingScorePercentage,
    date: formattedDate,
    explanations: displayExplanations,
    remainingAttempts: recorded.remainingAttempts,
    ...(recorded.progress ? { progress: recorded.progress } : {}),
  });
}
