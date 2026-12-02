export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import {
  getQuizDefinition,
  getQuizQuestions,
  type UserAuthContext,
} from '@/lib/server/quizCatalog';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { getUserProgress } from '@/lib/server/db';
import { getActiveSemester } from '@/lib/server/academicTermStore';
import { getAccessControlPolicy } from '@/lib/server/accessControlStore';
import { authorizeQuiz } from '@/lib/server/quizAuthorization';
import { prepareQuizOptionOrder } from '@/lib/server/quizOptionOrder';
import { consumeRateLimits } from '@/lib/server/db';
import { getClientIp, validateOrigin } from '@/lib/server/security';

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  let body: { quizId?: unknown; orderToken?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 });
  }

  const quizId = typeof body.quizId === 'string' ? body.quizId.trim() : '';
  if (!quizId) {
    return NextResponse.json({ error: 'invalid_quiz_id' }, { status: 400 });
  }

  const quiz = getQuizDefinition(quizId);
  const questions = getQuizQuestions(quizId);
  if (!quiz || questions.length !== quiz.questionIds.length) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  // Pre-authorization IP flood gate (same split as the evaluate route):
  // the IP bucket is consumed before authorization so anonymous flooding
  // from one IP is stopped at 30 prepares / 15 min; the per-user bucket
  // below is consumed only after authorization.
  const prepareIpRateLimit = consumeRateLimits([
    { key: `quiz-prepare:ip:${getClientIp(request)}`, maxAttempts: 30, windowSeconds: 15 * 60 },
  ]);
  if (!prepareIpRateLimit.allowed) {
    const retryAfter = Math.max(1, prepareIpRateLimit.retryAfter || 60);
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  const auth = await resolveAuthenticatedSession(request);
  let userContext: UserAuthContext | null = null;
  if (auth?.kind === 'admin') {
    userContext = { id: auth.payload.id, email: auth.payload.email, role: 'admin' };
  } else if (auth?.kind === 'student') {
    userContext = {
      id: auth.user.id,
      email: auth.user.email,
      role: auth.user.role,
      subscription_type: auth.user.subscription_type,
      subscribed_unit_ids: auth.user.subscribed_unit_ids,
    };
  }

  const progress = auth?.kind === 'student' ? getUserProgress(auth.user.id) : null;
  const authorization = authorizeQuiz(
    userContext,
    quiz,
    getActiveSemester(),
    getAccessControlPolicy(),
    progress,
  );
  if (!authorization.allowed) {
    return NextResponse.json(
      { error: authorization.error || 'forbidden', message: authorization.message },
      { status: authorization.status },
    );
  }

  const userKey = userContext?.id || `anon:${getClientIp(request)}`;

  // Per-user rate limiting is consumed only after authorization, so
  // requests that would be rejected 401/403/404 do not burn one of the
  // user's 30 prepare attempts. (The shared IP bucket was already consumed
  // above, before authorization, as the anonymous flood gate.)
  const prepareRateLimit = consumeRateLimits(
    userContext
      ? [{ key: `quiz-prepare:user:${userContext.id}`, maxAttempts: 30, windowSeconds: 15 * 60 }]
      : [],
  );
  if (!prepareRateLimit.allowed) {
    const retryAfter = Math.max(1, prepareRateLimit.retryAfter || 60);
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  try {
    // A fresh shuffle + fresh token is issued for every attempt; a token
    // sent by the client is never reused (see prepareQuizOptionOrder).
    const prepared = prepareQuizOptionOrder(quiz.id, userKey, questions, null);
    return NextResponse.json(prepared, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }
}
