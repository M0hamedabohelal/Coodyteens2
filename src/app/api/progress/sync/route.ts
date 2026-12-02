export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import { validateOrigin } from '@/lib/server/security';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { getUserProgress, updateUserPreferencesProgress } from '@/lib/server/db';
import { emptyProgress } from '@/features/progress/lib/progressRules';
import type { StudentProgress } from '@/shared/types';

const FORBIDDEN_CLIENT_PROGRESS_FIELDS = [
  'completedLessons',
  'completedUnitExams',
  'completedCumulativeExams',
  'completedTopics',
  'completedTopicCumulative',
  'examResults',
  'subscriptionType',
  'subscribedUnitIds',
] as const;

function sanitizeLastActiveItem(
  raw: unknown,
): StudentProgress['lastActiveItem'] | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  if (typeof raw !== 'object' || Array.isArray(raw)) return undefined;

  const candidate = raw as Record<string, unknown>;
  const type = candidate.type;
  const id = typeof candidate.id === 'string' ? candidate.id.trim().slice(0, 80) : '';
  const title = typeof candidate.title === 'string' ? candidate.title.trim().slice(0, 160) : '';
  const subtitle =
    typeof candidate.subtitle === 'string' ? candidate.subtitle.trim().slice(0, 160) : '';
  const link = typeof candidate.link === 'string' ? candidate.link.trim().slice(0, 200) : '';

  if (type !== 'lesson' && type !== 'topic') return undefined;
  if (!id || !title || !link) return undefined;
  if (!link.startsWith('/curriculum/') && !link.startsWith('/programming/')) return undefined;

  return { type, id, title, subtitle, link };
}

/**
 * Synchronizes non-privileged student preferences (`selectedGradeId`, `lastActiveItem`)
 * and returns the authoritative server-verified progress snapshot.
 * Any attempt to push client-forged completions, exam results, or subscriptions is rejected.
 */
export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const auth = await resolveAuthenticatedSession(request);
  if (!auth) {
    return NextResponse.json(
      { error: 'unauthorized', message: 'يرجى تسجيل الدخول لمزامنة التقدم.' },
      { status: 401 },
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
        { status: 400 },
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
      { status: 400 },
    );
  }

  for (const field of FORBIDDEN_CLIENT_PROGRESS_FIELDS) {
    if (field in body) {
      return NextResponse.json(
        {
          error: 'server_verified_only',
          message:
            'لا يُسمح بتعديل التقدم أو النتائج أو الاشتراك من العميل؛ التحديث يتم حصراً عبر تقييم الخادم.',
        },
        { status: 403 },
      );
    }
  }

  let selectedGradeId: 'grade-1' | 'grade-2' | undefined;
  if ('selectedGradeId' in body && body.selectedGradeId !== undefined) {
    if (body.selectedGradeId !== 'grade-1' && body.selectedGradeId !== 'grade-2') {
      return NextResponse.json(
        {
          error: 'invalid_grade_id',
          message: 'الصف الدراسي غير صالح أو غير مدعوم. الخيارات المتاحة: grade-1 أو grade-2.',
        },
        { status: 400 },
      );
    }
    selectedGradeId = body.selectedGradeId;
  }

  const lastActiveItem = sanitizeLastActiveItem(body.lastActiveItem);
  if (
    'lastActiveItem' in body &&
    body.lastActiveItem !== undefined &&
    lastActiveItem === undefined
  ) {
    return NextResponse.json(
      { error: 'invalid_last_active', message: 'بيانات آخر نشاط غير صالحة.' },
      { status: 400 },
    );
  }

  if (auth.kind === 'admin') {
    return NextResponse.json({
      ok: true,
      progress: {
        ...emptyProgress,
        selectedGradeId: selectedGradeId || 'grade-2',
        ...(lastActiveItem ? { lastActiveItem } : {}),
        subscriptionType: 'term',
        subscribedUnitIds: [],
      },
    });
  }

  const updated =
    selectedGradeId !== undefined || lastActiveItem !== undefined
      ? updateUserPreferencesProgress(auth.user.id, { selectedGradeId, lastActiveItem })
      : getUserProgress(auth.user.id);

  if (!updated) {
    return NextResponse.json(
      { error: 'not_found', message: 'تعذر تحديث التقدم.' },
      { status: 404 },
    );
  }

  return NextResponse.json(
    { ok: true, progress: updated },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
