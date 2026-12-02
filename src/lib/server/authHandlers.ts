import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_MAX_AGE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getAdminEmails,
  getAdminEpoch,
  signSession,
  toPublicUser,
  type SessionPayload,
} from '@/lib/session';
import {
  getUserByEmail,
  createUser,
  verifyPassword,
  consumeRateLimits,
  clearRateLimit,
  type UserRecord,
} from '@/lib/server/db';
import { verifyAdminPassword } from '@/lib/server/adminAuth';

const EGYPT_PHONE_RE = /^01[0125][0-9]{8}$/;

export interface AuthBody {
  action?: string;
  email?: string;
  password?: string;
  name?: string;
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
}

export function sessionCookieOptions(maxAge: number = SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export function serializeStudentUser(user: UserRecord, units: string[]) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    gradeId: user.grade_id,
    studentPhone: user.student_phone || undefined,
    parentPhone: user.parent_phone || undefined,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`,
    subscriptionType: user.subscription_type,
    subscribedUnitIds: units,
  };
}

export async function handleAdminLogin(params: {
  email: string;
  password: string;
  body: AuthBody;
  secret: string;
  emailRateLimitKey: string;
  ipRateLimitKey: string;
}) {
  const { email, password, body, secret, emailRateLimitKey, ipRateLimitKey } = params;
  const hasAdminSecret = Boolean(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD);
  if (!hasAdminSecret) {
    console.error('[AdminAuth] Neither ADMIN_PASSWORD_HASH nor ADMIN_PASSWORD is set.');
    return NextResponse.json(
      { error: 'configuration_error', message: 'خطأ في إعدادات النظام الإداري.' },
      { status: 500 },
    );
  }

  // The attempt was already consumed atomically by the session route, so a
  // wrong password records nothing here — recording again would double-count.
  if (!verifyAdminPassword(password)) {
    return NextResponse.json(
      { error: 'invalid_credentials', message: 'بيانات الدخول غير صحيحة.' },
      { status: 401 },
    );
  }

  clearRateLimit(emailRateLimitKey);
  clearRateLimit(ipRateLimitKey);

  // Admin grade is fixed server-side: the client must never choose it.
  // The epoch ties this token to the current admin credential; changing
  // ADMIN_PASSWORD_HASH / ADMIN_PASSWORD invalidates it.
  const adminEpoch = await getAdminEpoch();
  const payload: SessionPayload = {
    id: `admin-${email}`,
    email,
    role: 'admin',
    name: (body.name || '').trim() || 'مشرف المنصة',
    gradeId: 'grade-2',
    adminEpoch: adminEpoch ?? undefined,
    exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE,
  };

  const token = await signSession(payload, secret);
  const response = NextResponse.json({ user: toPublicUser(payload) });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(ADMIN_SESSION_MAX_AGE));
  return response;
}

export async function handleStudentSignup(params: {
  email: string;
  password: string;
  body: AuthBody;
  secret: string;
  clientIp: string;
  emailRateLimitKey: string;
  ipRateLimitKey: string;
}) {
  const { email, password, body, secret, clientIp, emailRateLimitKey, ipRateLimitKey } = params;
  const signupIpKey = `auth:signup:${clientIp}`;
  // Signup attempts are counted atomically too (2.2): the route-level
  // consume already counted this request against the email/IP keys; this
  // consumes the signup-specific IP bucket in the same atomic way.
  const signupLimit = consumeRateLimits([
    { key: signupIpKey, maxAttempts: 10, windowSeconds: 15 * 60 },
  ]);
  if (!signupLimit.allowed) {
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: `تم تجاوز الحد المسموح لإنشاء الحسابات. يرجى الانتظار ${Math.ceil(
          (signupLimit.retryAfter || 60) / 60,
        )} دقيقة.`,
      },
      { status: 429, headers: { 'Retry-After': String(signupLimit.retryAfter || 60) } },
    );
  }

  // An admin email must never be registered as a student, even if ADMIN_EMAILS
  // was empty when the check in the session route ran. Enforced here in the
  // handler itself (and again inside createUser) so no caller order can bypass it.
  if (getAdminEmails().includes(email.trim().toLowerCase())) {
    return NextResponse.json(
      {
        error: 'email_reserved_admin',
        message: 'هذا البريد مخصص لحساب مشرف ولا يمكن تسجيله كطالب.',
      },
      { status: 409 },
    );
  }

  if (body.gradeId && !['grade-1', 'grade-2'].includes(body.gradeId)) {
    return NextResponse.json(
      {
        error: 'invalid_grade_id',
        message: 'الصف الدراسي المحدد غير صحيح. الخيارات المتاحة: grade-1 أو grade-2.',
      },
      { status: 400 },
    );
  }

  const studentName = (body.name || '').trim();
  if (studentName.length < 3) {
    return NextResponse.json(
      { error: 'invalid_name', message: 'يرجى إدخال اسم الطالب ثلاثي أو رباعي.' },
      { status: 400 },
    );
  }

  const studentPhone = (body.studentPhone || '').trim().replace(/\s+/g, '');
  const parentPhone = (body.parentPhone || '').trim().replace(/\s+/g, '');

  if (studentPhone && !EGYPT_PHONE_RE.test(studentPhone)) {
    return NextResponse.json(
      {
        error: 'invalid_phone',
        message: 'رقم هاتف الطالب يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.',
      },
      { status: 400 },
    );
  }

  if (parentPhone && !EGYPT_PHONE_RE.test(parentPhone)) {
    return NextResponse.json(
      {
        error: 'invalid_phone',
        message: 'رقم هاتف ولي الأمر يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.',
      },
      { status: 400 },
    );
  }

  if (getUserByEmail(email)) {
    // Attempt already consumed atomically above; nothing to record here.
    return NextResponse.json(
      { error: 'email_exists', message: 'هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.' },
      { status: 409 },
    );
  }

  let newUser;
  try {
    newUser = createUser({
      name: studentName,
      email,
      password,
      gradeId: body.gradeId === 'grade-2' ? 'grade-2' : 'grade-1',
      studentPhone,
      parentPhone,
      role: 'student',
    });
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    // (E5) Two parallel signups with the same email can both pass the
    // getUserByEmail check above; the UNIQUE constraint on users.email
    // is the final guard, and its violation must surface as 409
    // email_exists — not an uncaught 500.
    const sqliteCode =
      err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
    if (
      code === 'admin_email_forbidden' ||
      sqliteCode === 'SQLITE_CONSTRAINT_UNIQUE' ||
      code.includes('UNIQUE constraint failed: users.email')
    ) {
      if (code === 'admin_email_forbidden') {
        return NextResponse.json(
          {
            error: 'email_reserved_admin',
            message: 'هذا البريد مخصص لحساب مشرف ولا يمكن تسجيله كطالب.',
          },
          { status: 409 },
        );
      }
      return NextResponse.json(
        {
          error: 'email_exists',
          message: 'هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.',
        },
        { status: 409 },
      );
    }
    if (code === 'invalid_grade_id') {
      return NextResponse.json(
        { error: 'invalid_grade_id', message: 'الصف الدراسي المحدد غير صحيح.' },
        { status: 400 },
      );
    }
    throw err;
  }

  clearRateLimit(emailRateLimitKey);
  clearRateLimit(ipRateLimitKey);

  const payload: SessionPayload = {
    id: newUser.id,
    email: newUser.email,
    role: 'student',
    name: newUser.name,
    gradeId: newUser.grade_id,
    subscriptionType: 'none',
    subscribedUnitIds: [],
    sessionVersion: newUser.session_version,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };

  const token = await signSession(payload, secret);
  const response = NextResponse.json({ user: serializeStudentUser(newUser, []) });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}

export async function handleStudentLogin(params: {
  email: string;
  password: string;
  secret: string;
  emailRateLimitKey: string;
  ipRateLimitKey: string;
}) {
  const { email, password, secret, emailRateLimitKey, ipRateLimitKey } = params;
  const existingUser = getUserByEmail(email);
  if (!existingUser || !verifyPassword(password, existingUser.password_hash)) {
    // The attempt was already consumed atomically by the session route.
    return NextResponse.json(
      {
        error: 'invalid_credentials',
        message: 'بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني وكلمة المرور.',
      },
      { status: 401 },
    );
  }

  clearRateLimit(emailRateLimitKey);
  clearRateLimit(ipRateLimitKey);

  let units: string[] = [];
  try {
    units = JSON.parse(existingUser.subscribed_unit_ids || '[]');
  } catch {
    units = [];
  }

  const payload: SessionPayload = {
    id: existingUser.id,
    email: existingUser.email,
    role: 'student',
    name: existingUser.name,
    gradeId: existingUser.grade_id,
    subscriptionType: existingUser.subscription_type,
    subscribedUnitIds: units,
    sessionVersion: existingUser.session_version,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };

  const token = await signSession(payload, secret);
  const response = NextResponse.json({ user: serializeStudentUser(existingUser, units) });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
