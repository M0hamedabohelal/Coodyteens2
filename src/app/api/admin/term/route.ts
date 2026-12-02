export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import { validateOrigin } from '@/lib/server/security';
import { getActiveSemester, setActiveSemester } from '@/lib/server/academicTermStore';

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();
  return NextResponse.json({ activeSemester: getActiveSemester() });
}

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  let body: { activeSemester?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  if (body.activeSemester !== 'sem-1' && body.activeSemester !== 'sem-2') {
    return NextResponse.json(
      { error: 'invalid_semester', message: 'الفصل الدراسي المحدد غير صالح.' },
      { status: 400 },
    );
  }

  const activeSemester = setActiveSemester(body.activeSemester);
  return NextResponse.json({ success: true, activeSemester });
}
