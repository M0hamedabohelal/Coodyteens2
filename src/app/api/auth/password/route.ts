export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getSessionSecret,
  signSession,
  type SessionPayload,
} from '@/lib/session';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import {
  changeUserPassword,
  clearRateLimit,
  consumeRateLimits,
  verifyPassword,
} from '@/lib/server/db';
import { getClientIp, validateOrigin } from '@/lib/server/security';

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  };
}

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }

  const auth = await resolveAuthenticatedSession(request);
  if (!auth) {
    return NextResponse.json(
      { error: 'unauthorized', message: 'يرجى تسجيل الدخول لتغيير كلمة المرور.' },
      { status: 401 },
    );
  }

  if (auth.kind === 'admin') {
    return NextResponse.json(
      {
        error: 'admin_password_managed_via_env',
        message: 'كلمة مرور المشرف تُدار من متغيرات بيئة الخادم.',
      },
      { status: 400 },
    );
  }

  let body: { currentPassword?: string; newPassword?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
      { status: 400 },
    );
  }

  const currentPassword = (body.currentPassword || '').trim();
  const newPassword = (body.newPassword || '').trim();

  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return NextResponse.json(
      { error: 'invalid_password', message: 'كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف.' },
      { status: 400 },
    );
  }

  if (currentPassword === newPassword) {
    return NextResponse.json(
      { error: 'same_password', message: 'يجب اختيار كلمة مرور جديدة مختلفة عن الحالية.' },
      { status: 400 },
    );
  }

  const clientIp = getClientIp(request);
  const userRateKey = `pwd-change:user:${auth.user.id}`;
  const ipRateKey = `pwd-change:ip:${clientIp}`;
  // Atomic consume (F4): the check and the increment happen in one
  // IMMEDIATE transaction, so parallel wrong-password attempts cannot all
  // slip past the 5-attempt cap. A successful change clears both keys
  // below, so only failed attempts count against the cap.
  const rateResult = consumeRateLimits([
    { key: userRateKey, maxAttempts: 5, windowSeconds: 15 * 60 },
    { key: ipRateKey, maxAttempts: 20, windowSeconds: 15 * 60 },
  ]);
  if (!rateResult.allowed) {
    const retryAfter = Math.max(1, rateResult.retryAfter || 60);
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: 'تم تجاوز عدد محاولات تغيير كلمة المرور. يرجى المحاولة لاحقاً.',
      },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  if (!verifyPassword(currentPassword, auth.user.password_hash)) {
    return NextResponse.json(
      { error: 'invalid_credentials', message: 'كلمة المرور الحالية غير صحيحة.' },
      { status: 401 },
    );
  }

  clearRateLimit(userRateKey);
  clearRateLimit(ipRateKey);

  const changed = changeUserPassword(auth.user.id, newPassword);
  if (!changed) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  let units: string[] = [];
  try {
    units = JSON.parse(auth.user.subscribed_unit_ids || '[]');
  } catch {
    units = [];
  }

  const nextPayload: SessionPayload = {
    id: auth.user.id,
    email: auth.user.email,
    role: 'student',
    name: auth.user.name,
    gradeId: auth.user.grade_id,
    subscriptionType: auth.user.subscription_type,
    subscribedUnitIds: units,
    sessionVersion: changed.sessionVersion,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };

  const token = await signSession(nextPayload, secret);
  const response = NextResponse.json({
    success: true,
    message: 'تم تغيير كلمة المرور وإبطال الجلسات القديمة بنجاح.',
  });
  response.cookies.set(SESSION_COOKIE, token, cookieOptions());
  return response;
}
