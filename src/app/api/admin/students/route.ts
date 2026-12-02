export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import crypto from 'node:crypto';
import { getAdminEmails } from '@/lib/session';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import {
  listStudents,
  getUserByEmail,
  createUser,
  updateStudentAdminControls,
} from '@/lib/server/db';
import { validateOrigin } from '@/lib/server/security';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const EGYPT_PHONE_RE = /^01[0125][0-9]{8}$/;

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  const students = listStudents();
  return NextResponse.json({ students });
}

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  let body: {
    name?: string;
    email?: string;
    password?: string;
    gradeId?: string;
    studentPhone?: string;
    parentPhone?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
      { status: 400 },
    );
  }

  const name = (body.name || '').trim();
  if (name.length < 3) {
    return NextResponse.json(
      { error: 'invalid_name', message: 'اسم الطالب يجب ألا يقل عن 3 أحرف.' },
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

  if (getAdminEmails().includes(email)) {
    return NextResponse.json(
      {
        error: 'email_reserved_admin',
        message: 'هذا البريد مخصص لحساب مشرف ولا يمكن تسجيله كطالب.',
      },
      { status: 409 },
    );
  }

  if (body.gradeId !== undefined && body.gradeId !== 'grade-1' && body.gradeId !== 'grade-2') {
    return NextResponse.json(
      {
        error: 'invalid_grade_id',
        message: 'الصف الدراسي غير مدعوم. الخيارات المتاحة: grade-1 أو grade-2.',
      },
      { status: 400 },
    );
  }
  const gradeId = body.gradeId === 'grade-1' ? 'grade-1' : 'grade-2';

  const studentPhone = (body.studentPhone || '').trim().replace(/\s+/g, '');
  if (studentPhone && !EGYPT_PHONE_RE.test(studentPhone)) {
    return NextResponse.json(
      {
        error: 'invalid_phone',
        message: 'رقم هاتف الطالب يجب أن يكون 11 رقماً مصرياً صالحاً (010, 011, 012, 015).',
      },
      { status: 400 },
    );
  }

  const parentPhone = (body.parentPhone || '').trim().replace(/\s+/g, '');
  if (parentPhone && !EGYPT_PHONE_RE.test(parentPhone)) {
    return NextResponse.json(
      {
        error: 'invalid_phone',
        message: 'رقم ولي الأمر يجب أن يكون 11 رقماً مصرياً صالحاً (010, 011, 012, 015).',
      },
      { status: 400 },
    );
  }

  const existing = getUserByEmail(email);
  if (existing) {
    return NextResponse.json(
      { error: 'email_exists', message: 'البريد الإلكتروني مسجل لطالب آخر بالفعل.' },
      { status: 409 },
    );
  }

  const providedPassword = (body.password || '').trim();
  if (providedPassword && providedPassword.length < 8) {
    return NextResponse.json(
      { error: 'invalid_password', message: 'كلمة المرور يجب ألا تقل عن 8 أحرف.' },
      { status: 400 },
    );
  }

  // When no password is supplied, generate a strong temporary password and
  // return it once so the admin can hand it to the student (P2-3).
  const temporaryPassword = providedPassword || crypto.randomBytes(9).toString('hex');
  let newUser;
  try {
    newUser = createUser({
      name,
      email,
      password: temporaryPassword,
      gradeId,
      studentPhone: studentPhone || undefined,
      parentPhone: parentPhone || undefined,
      role: 'student',
    });
  } catch (e) {
    if (e instanceof Error && e.message === 'admin_email_forbidden') {
      return NextResponse.json(
        { error: 'email_reserved_admin', message: 'هذا البريد محجوز لحساب مشرف.' },
        { status: 409 },
      );
    }
    if (e instanceof Error && e.message === 'invalid_grade_id') {
      return NextResponse.json(
        { error: 'invalid_grade_id', message: 'الصف غير صالح.' },
        { status: 400 },
      );
    }
    throw e;
  }

  return NextResponse.json({
    success: true,
    message: 'تم إضافة حساب الطالب بنجاح في قاعدة البيانات.',
    ...(providedPassword ? {} : { temporaryPassword }),
    student: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      gradeId: newUser.grade_id,
      studentPhone: newUser.student_phone,
      parentPhone: newUser.parent_phone,
      subscriptionType: newUser.subscription_type,
      subscribedUnitIds: [],
      createdAt: newUser.created_at,
    },
  });
}

export async function PATCH(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  let body: {
    studentId?: string;
    gradeId?: string;
    subscriptionType?: string;
    subscribedUnitIds?: unknown;
  } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_json', message: 'بيانات الطلب غير صالحة.' },
      { status: 400 },
    );
  }

  const studentId = (body.studentId || '').trim();
  if (!studentId) {
    return NextResponse.json(
      { error: 'missing_student_id', message: 'معرف الطالب مطلوب.' },
      { status: 400 },
    );
  }

  let nextGradeId: 'grade-1' | 'grade-2' | undefined;
  if (body.gradeId !== undefined) {
    if (body.gradeId !== 'grade-1' && body.gradeId !== 'grade-2') {
      return NextResponse.json(
        { error: 'invalid_grade_id', message: 'الصف الدراسي يجب أن يكون الأول أو الثاني الثانوي.' },
        { status: 400 },
      );
    }
    nextGradeId = body.gradeId;
  }

  let nextSubType: 'none' | 'unit' | 'term' | undefined;
  if (body.subscriptionType !== undefined) {
    if (
      body.subscriptionType !== 'none' &&
      body.subscriptionType !== 'unit' &&
      body.subscriptionType !== 'term'
    ) {
      return NextResponse.json(
        { error: 'invalid_subscription_type', message: 'نوع الاشتراك غير صالح.' },
        { status: 400 },
      );
    }
    nextSubType = body.subscriptionType;
  }

  let nextUnitIds: string[] | undefined;
  if (body.subscribedUnitIds !== undefined) {
    if (!Array.isArray(body.subscribedUnitIds)) {
      return NextResponse.json(
        { error: 'invalid_unit_ids', message: 'قائمة الوحدات المفعلة غير صالحة.' },
        { status: 400 },
      );
    }
    nextUnitIds = body.subscribedUnitIds.filter((id): id is string => typeof id === 'string');
  }

  const updated = updateStudentAdminControls(studentId, {
    gradeId: nextGradeId,
    subscriptionType: nextSubType,
    subscribedUnitIds: nextUnitIds,
  });

  if (!updated) {
    return NextResponse.json(
      { error: 'student_not_found', message: 'حساب الطالب غير موجود.' },
      { status: 404 },
    );
  }

  return NextResponse.json({
    success: true,
    message: 'تم تحديث بيانات واشتراك الطالب بنجاح.',
    student: updated,
  });
}
