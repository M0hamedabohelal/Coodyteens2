import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import { validateOrigin } from '@/lib/server/security';
import { getActiveSemester, setActiveSemester } from '@/lib/server/academicTermStore';
import { getAccessControlPolicy, setAccessControlPolicy } from '@/lib/server/accessControlStore';

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  return NextResponse.json({
    activeSemester: getActiveSemester(),
    policy: getAccessControlPolicy(),
  });
}

export async function PUT(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  let body: { policy?: unknown; activeSemester?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_json', message: 'بيانات الطلب غير صالحة.' },
      { status: 400 },
    );
  }

  if (!body.policy || typeof body.policy !== 'object' || Array.isArray(body.policy)) {
    return NextResponse.json(
      { error: 'invalid_policy', message: 'صيغة سياسة القفل والفتح غير صالحة.' },
      { status: 400 },
    );
  }

  let nextSemester = getActiveSemester();
  if (body.activeSemester !== undefined) {
    if (body.activeSemester !== 'sem-1' && body.activeSemester !== 'sem-2') {
      return NextResponse.json(
        { error: 'invalid_semester', message: 'الترم يجب أن يكون sem-1 أو sem-2.' },
        { status: 400 },
      );
    }
    nextSemester = setActiveSemester(body.activeSemester);
  }

  const policy = setAccessControlPolicy(body.policy);
  return NextResponse.json({
    success: true,
    activeSemester: nextSemester,
    policy,
  });
}
