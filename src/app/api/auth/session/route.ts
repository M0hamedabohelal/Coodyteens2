export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, getAdminEmails, getSessionSecret, toPublicUser, verifySession } from '@/lib/session';
import { revokeSessionJti } from '@/lib/server/db/sessionRevocations';
import { consumeRateLimits } from '@/lib/server/db';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { validateOrigin, getClientIp } from '@/lib/server/security';
import {
  type AuthBody,
  handleAdminLogin,
  handleStudentLogin,
  handleStudentSignup,
  serializeStudentUser,
  sessionCookieOptions,
} from '@/lib/server/authHandlers';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ user: null, configured: false });
  }

  const rawToken = request.cookies.get(SESSION_COOKIE)?.value;
  if (!rawToken) {
    return NextResponse.json({ user: null, configured: true });
  }

  let resolved: Awaited<ReturnType<typeof resolveAuthenticatedSession>> = null;
  try {
    resolved = await resolveAuthenticatedSession(request);
  } catch (e) {
    console.error('[session] failed to resolve user from database', e);
    return NextResponse.json({ user: null, configured: true, degraded: true });
  }

  if (!resolved) {
    const response = NextResponse.json({ user: null, configured: true });
    response.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions(), maxAge: 0 });
    return response;
  }

  if (resolved.kind === 'admin') {
    const hasAdminAuth = Boolean(
      process.env.ADMIN_PASSWORD_HASH?.trim() || process.env.ADMIN_PASSWORD,
    );
    if (!hasAdminAuth) {
      const response = NextResponse.json({ user: null, configured: true });
      response.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions(), maxAge: 0 });
      return response;
    }
    return NextResponse.json({ user: toPublicUser(resolved.payload), configured: true });
  }

  const user = resolved.user;
  let units: string[] = [];
  try {
    units = JSON.parse(user.subscribed_unit_ids || '[]');
  } catch {
    units = [];
  }

  return NextResponse.json({
    user: serializeStudentUser(user, units),
    configured: true,
  });
}

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json(
      { error: 'forbidden', message: 'طلب غير مصرح به (فشل التحقق من مصدر الطلب).' },
      { status: 403 },
    );
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json(
      {
        error: 'server_not_configured',
        message: 'SESSION_SECRET غير مضبوط على السيرفر (32 حرفاً على الأقل).',
      },
      { status: 500 },
    );
  }

  let body: AuthBody = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
      { status: 400 },
    );
  }

  const email = (body.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: 'invalid_email', message: 'صيغة البريد الإلكتروني غير صحيحة.' },
      { status: 400 },
    );
  }

  const password = (body.password || '').trim();
  if (!password || password.length < 8) {
    return NextResponse.json(
      { error: 'invalid_password', message: 'كلمة المرور مطلوبة ويجب ألا تقل عن 8 أحرف.' },
      { status: 400 },
    );
  }

  const clientIp = getClientIp(request);
  const emailRateLimitKey = `auth:email:${email}`;
  const ipRateLimitKey = `auth:ip:${clientIp}`;

  // Atomic consume (2.2): the check and the increment happen in one
  // IMMEDIATE transaction, so parallel login/signup attempts cannot race
  // past the cap the way check-then-record could.
  const rateResult = consumeRateLimits([
    { key: emailRateLimitKey, maxAttempts: 5, windowSeconds: 15 * 60 },
    { key: ipRateLimitKey, maxAttempts: 20, windowSeconds: 15 * 60 },
  ]);

  if (!rateResult.allowed) {
    const retryAfter = Math.max(1, rateResult.retryAfter || 60);
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: `تم تجاوز الحد المسموح من محاولات الدخول (5 محاولات). يرجى الانتظار ${Math.ceil(
          retryAfter / 60,
        )} دقيقة قبل المحاولة مرة أخرى.`,
      },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  const adminEmails = getAdminEmails();
  if (adminEmails.length > 0 && adminEmails.includes(email)) {
    return handleAdminLogin({ email, password, body, secret, emailRateLimitKey, ipRateLimitKey });
  }

  if (body.action === 'signup') {
    return handleStudentSignup({
      email,
      password,
      body,
      secret,
      clientIp,
      emailRateLimitKey,
      ipRateLimitKey,
    });
  }

  return handleStudentLogin({ email, password, secret, emailRateLimitKey, ipRateLimitKey });
}

export async function DELETE(request: NextRequest) {
  // Revoke the token server-side (not just clear the cookie) so a stolen
  // token stops working even before its exp.
  try {
    const secret = getSessionSecret();
    const rawToken = request.cookies.get(SESSION_COOKIE)?.value;
    if (secret && rawToken) {
      const payload = await verifySession(rawToken, secret);
      if (payload?.jti && payload?.id) revokeSessionJti(payload.jti, payload.id);
    }
  } catch {
    // Logout must still clear the cookie even if revocation fails.
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions(), maxAge: 0 });
  return response;
}
