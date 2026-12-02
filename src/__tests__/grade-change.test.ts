import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { PATCH } from '@/app/api/auth/grade/route';
import { SESSION_COOKIE, signSession } from '@/lib/session';
import {
  createUser,
  getDb,
  getUserById,
  getUserProgress,
  resetTestDbForTesting,
} from '@/lib/server/db';

describe('PATCH /api/auth/grade (2.1)', () => {
  const secret = 'grade-change-test-session-secret-32-chars';
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  async function makeStudentCookie(gradeId: 'grade-1' | 'grade-2') {
    const user = createUser({
      name: 'طالب تغيير الصف',
      email: `grade-${gradeId}-${Date.now()}@example.test`,
      password: 'StrongPass123!',
      gradeId,
    });
    const token = await signSession(
      {
        id: user.id,
        email: user.email,
        role: 'student',
        name: user.name,
        gradeId: user.grade_id,
        sessionVersion: user.session_version,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    return { user, cookie: `${SESSION_COOKIE}=${token}` };
  }

  function patchGrade(cookie: string | undefined, body: unknown) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      host: 'localhost:3000',
      origin: 'http://localhost:3000',
    };
    if (cookie) headers.cookie = cookie;
    return PATCH(
      new NextRequest('http://localhost:3000/api/auth/grade', {
        method: 'PATCH',
        headers,
        body: JSON.stringify(body),
      }),
    );
  }

  it('changes grade before any subscription: users.grade_id and progress.selected_grade_id move together', async () => {
    const { user, cookie } = await makeStudentCookie('grade-1');
    const response = await patchGrade(cookie, { gradeId: 'grade-2' });
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.user.gradeId).toBe('grade-2');
    expect(getUserById(user.id)!.grade_id).toBe('grade-2');
    expect(getUserProgress(user.id)?.selectedGradeId).toBe('grade-2');
    // The session cookie is re-issued with the new grade.
    expect(response.headers.get('set-cookie') || '').toContain(SESSION_COOKIE);
  });

  it('blocks the change after a subscription is active, leaving the grade untouched', async () => {
    const { user, cookie } = await makeStudentCookie('grade-1');
    getDb()
      .prepare("UPDATE users SET subscription_type = 'unit', subscribed_unit_ids = ? WHERE id = ?")
      .run(JSON.stringify(['g1-unit-1']), user.id);

    const response = await patchGrade(cookie, { gradeId: 'grade-2' });
    expect(response.status).toBe(403);
    expect((await response.json()).error).toBe('grade_change_blocked');
    expect(getUserById(user.id)!.grade_id).toBe('grade-1');
    expect(getUserProgress(user.id)?.selectedGradeId).toBe('grade-1');
  });

  it('rejects an invalid grade and unauthenticated requests', async () => {
    const { cookie } = await makeStudentCookie('grade-1');
    const invalid = await patchGrade(cookie, { gradeId: 'grade-9' });
    expect(invalid.status).toBe(400);

    const anon = await patchGrade(undefined, { gradeId: 'grade-2' });
    expect(anon.status).toBe(401);
  });
});
