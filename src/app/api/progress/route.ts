export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import { validateOrigin } from '@/lib/server/security';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { getUserProgress } from '@/lib/server/db';
import { emptyProgress } from '@/features/progress/lib/progressRules';

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const auth = await resolveAuthenticatedSession(request);
  if (!auth) {
    return NextResponse.json(
      { error: 'unauthorized', message: 'يرجى تسجيل الدخول لعرض سجل التقدم.' },
      { status: 401 },
    );
  }

  if (auth.kind === 'admin') {
    const adminGrade =
      auth.payload.gradeId === 'grade-1' || auth.payload.gradeId === 'grade-2'
        ? auth.payload.gradeId
        : 'grade-2';
    return NextResponse.json(
      {
        progress: {
          ...emptyProgress,
          selectedGradeId: adminGrade,
          subscriptionType: 'term',
          subscribedUnitIds: [],
        },
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const progress = getUserProgress(auth.user.id);
  if (!progress) {
    return NextResponse.json(
      { error: 'not_found', message: 'تعذر تحميل بيانات الطالب.' },
      { status: 404 },
    );
  }

  return NextResponse.json({ progress }, { headers: { 'Cache-Control': 'no-store' } });
}
