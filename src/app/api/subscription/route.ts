export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getSessionSecret,
  signSession,
  toPublicUser,
  type SessionPayload,
} from '@/lib/session';
import {
  redeemVoucherTransaction,
  consumeRateLimits,
  clearRateLimit,
} from '@/lib/server/db';
import { VALID_UNIT_OR_TRACK_RE } from '@/lib/server/db/schema';
import { PROGRAMMING_PRICING } from '@/features/billing/data/pricingPlans';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { validateOrigin, getClientIp } from '@/lib/server/security';

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  };
}

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const auth = await resolveAuthenticatedSession(request);
  if (!auth) {
    return NextResponse.json({
      authenticated: false,
      subscriptionType: 'none',
      subscribedUnitIds: [],
    });
  }

  if (auth.kind === 'student') {
    let units: string[] = [];
    try {
      units = JSON.parse(auth.user.subscribed_unit_ids || '[]');
    } catch {
      units = [];
    }
    return NextResponse.json({
      authenticated: true,
      subscriptionType: auth.user.subscription_type,
      subscribedUnitIds: units,
    });
  }

  return NextResponse.json({
    authenticated: true,
    subscriptionType: auth.payload.subscriptionType || 'none',
    subscribedUnitIds: auth.payload.subscribedUnitIds || [],
  });
}

export async function POST(request: NextRequest) {
  // 1. Origin / CSRF Check (Resolves P1-3)
  if (!validateOrigin(request)) {
    return NextResponse.json(
      { error: 'forbidden', message: 'طلب غير مصرح به (فشل التحقق من أصل الطلب).' },
      { status: 403 },
    );
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }

  const auth = await resolveAuthenticatedSession(request);
  if (!auth) {
    return NextResponse.json(
      { error: 'unauthorized', message: 'يرجى تسجيل الدخول أولاً لتفعيل الاشتراك.' },
      { status: 401 },
    );
  }

  if (auth.kind !== 'student') {
    return NextResponse.json(
      { error: 'forbidden', message: 'تفعيل أكواد الشحن مخصص لحسابات الطلاب فقط.' },
      { status: 403 },
    );
  }

  const dbUser = auth.user;

  // 2. Rate Limiting on voucher redemption (Resolves P0-5, P1-A)
  // Keyed on user ID to prevent voucher guessing across rotated X-Forwarded-For headers.
  // Atomic consume (2.2): check + increment in one IMMEDIATE transaction,
  // so parallel redemption attempts cannot race past the cap.
  const clientIp = getClientIp(request);
  const userRateLimitKey = `redeem:user:${dbUser.id}`;
  const ipRateLimitKey = `redeem:ip:${clientIp}`;

  const rateResult = consumeRateLimits([
    { key: userRateLimitKey, maxAttempts: 5, windowSeconds: 15 * 60 },
    { key: ipRateLimitKey, maxAttempts: 15, windowSeconds: 15 * 60 },
  ]);

  if (!rateResult.allowed) {
    const retryAfter = Math.max(1, rateResult.retryAfter || 60);
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: `تم تجاوز الحد المسموح من محاولات إدخال الأكواد (5 محاولات). يرجى الانتظار ${Math.ceil(
          retryAfter / 60,
        )} دقيقة قبل المحاولة مرة أخرى.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(retryAfter) },
      },
    );
  }

  let body: {
    action?: string;
    code?: string;
    plan?: 'unit' | 'term';
    unitId?: string;
    unitIds?: string[];
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const { action, code, unitId } = body;

  if (action === 'redeem') {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 5) {
      return NextResponse.json(
        { error: 'invalid_code', message: 'كود الشحن المدخل غير صالح أو غير مكتمل.' },
        { status: 400 },
      );
    }

    // Sanitize unitId input (Resolves P1-4): theoretical units, programming
    // tracks and the programming bundle id are all valid request targets.
    // Whether the voucher itself allows the requested unit is verified
    // inside redeemVoucherTransaction (unit_not_allowed).
    let sanitizedUnitId: string | undefined = undefined;
    if (unitId && typeof unitId === 'string') {
      const trimmed = unitId.trim();
      if (
        VALID_UNIT_OR_TRACK_RE.test(trimmed) ||
        trimmed === PROGRAMMING_PRICING.bundlePlan.id
      ) {
        sanitizedUnitId = trimmed;
      }
    }

    // Atomic DB transaction handling: voucher lookup, redemption record, user & progress update
    const result = redeemVoucherTransaction(
      cleanCode,
      dbUser.id,
      dbUser.grade_id || 'grade-1',
      sanitizedUnitId,
    );

    if (!result.success) {
      // The attempt was already consumed atomically above.
      return NextResponse.json(
        { error: result.error || 'invalid_code', message: result.message },
        { status: result.status || 400 },
      );
    }

    clearRateLimit(userRateLimitKey);
    clearRateLimit(ipRateLimitKey);

    // Update HMAC session cookie with the new verified entitlements
    const updatedPayload: SessionPayload = {
      id: dbUser.id,
      email: dbUser.email,
      role: 'student',
      name: dbUser.name,
      gradeId: dbUser.grade_id,
      subscriptionType: result.newSubscriptionType,
      subscribedUnitIds: result.newUnits,
      sessionVersion: dbUser.session_version,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    };

    const token = await signSession(updatedPayload, secret);

    const response = NextResponse.json({
      success: true,
      message: result.message,
      user: toPublicUser(updatedPayload),
    });

    response.cookies.set(SESSION_COOKIE, token, cookieOptions());
    return response;
  }

  return NextResponse.json({ error: 'invalid_action' }, { status: 400 });
}
