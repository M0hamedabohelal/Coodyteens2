import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import {
  sanitizeAccessControlPolicy,
  DEFAULT_ADMIN_LOCK_REASON,
  isUnitEffectiveTermLocked,
  type AccessControlPolicy,
} from '@/lib/accessControlPolicy';
import {
  isLessonLocked,
  isUnitExamLocked,
  isCumulativeExamLocked,
  isTopicLocked,
  isTopicCumulativeLocked,
} from '@/features/progress/lib/progressRules';
import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import type { StudentProgress } from '@/shared/types';
import {
  createUser,
  updateUserSubscription,
  updateStudentAdminControls,
  resetTestDbForTesting,
} from '@/lib/server/db';
import { setActiveSemester } from '@/lib/server/academicTermStore';
import { getAccessControlPolicy, setAccessControlPolicy } from '@/lib/server/accessControlStore';
import { getQuizDefinition, authorizeQuiz, type UserAuthContext } from '@/lib/server/quizCatalog';
import { authorizeMaterialAccess } from '@/lib/server/materialsAuth';
import { signSession, SESSION_COOKIE } from '@/lib/session';
import { GET as getAccessRoute, PUT as putAccessRoute } from '@/app/api/admin/access-control/route';
import { PATCH as patchStudentRoute } from '@/app/api/admin/students/route';

describe('Admin Access Control Policy, Authorization & Manual Student Updates', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  const origEnv = { ...process.env };

  const freeProgress: StudentProgress = {
    selectedGradeId: 'grade-1',
    completedLessons: [],
    completedUnitExams: [],
    completedCumulativeExams: [],
    completedTopics: [],
    completedTopicCumulative: [],
    examResults: {},
    subscriptionType: 'none',
    subscribedUnitIds: [],
  };

  const fullTermProgress: StudentProgress = {
    ...freeProgress,
    completedLessons: ['g1-u1-l1', 'g1-u1-l2', 'g1-u1-l3', 'g1-u1-l4'],
    completedUnitExams: ['g1-unit-1'],
    subscriptionType: 'term',
    subscribedUnitIds: ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4'],
  };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    resetTestDbForTesting();
    setActiveSemester('sem-1');
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('sanitizes access control policy and drops default entries cleanly', () => {
    const clean = sanitizeAccessControlPolicy({
      units: {
        'unit-1': { mode: 'locked', reason: '  قفل مؤقت للصيانة  ' },
        'unit-2': { mode: 'default', reason: 'ignored' },
        bad: { mode: 'hacked' },
      },
      tracks: {
        python: { mode: 'free_preview' },
      },
      exams: {
        'cum-exam-1-2': { mode: 'locked' },
      },
    });

    expect(clean.units).toEqual({
      'unit-1': { mode: 'locked', reason: 'قفل مؤقت للصيانة' },
    });
    expect(clean.tracks).toEqual({
      python: { mode: 'free_preview' },
    });
    expect(clean.exams).toEqual({
      'cum-exam-1-2': { mode: 'locked' },
    });
  });

  it('enforces manual unit/track/exam locks and free_preview overrides in progress rules', () => {
    const policy: AccessControlPolicy = {
      units: {
        'g1-unit-1': { mode: 'locked', reason: 'وحدة قيد المراجعة' },
        'g1-unit-3': { mode: 'free_preview' },
      },
      tracks: {
        python: { mode: 'locked' },
        html: { mode: 'free_preview' },
      },
      exams: {
        'cum-exam-g1-u1': { mode: 'locked' },
        'cum-exam-g1-u3': { mode: 'free_preview' },
      },
    };

    // Locked Unit 1 blocks even free Lesson 1, term subscribers, and demoUnlockAll
    expect(
      isLessonLocked(fullTermProgress, 'g1-u1-l1', 'g1-unit-1', mockUnits, true, 'sem-1', policy),
    ).toBe(true);
    expect(isUnitExamLocked(fullTermProgress, 'g1-unit-1', mockUnits, true, 'sem-1', policy)).toBe(
      true,
    );

    // Free preview on Grade 1 Unit 3 bypasses Term 2 lock (sem-1), subscription & sequence
    const g1Unit3 = mockUnits.find((u) => u.id === 'g1-unit-3');
    expect(isUnitEffectiveTermLocked(g1Unit3, 'sem-1', policy)).toBe(false);
    expect(
      isLessonLocked(freeProgress, 'g1-u3-l1', 'g1-unit-3', mockUnits, false, 'sem-1', policy),
    ).toBe(false);
    expect(
      isLessonLocked(freeProgress, 'g1-u3-l3', 'g1-unit-3', mockUnits, false, 'sem-1', policy),
    ).toBe(false);
    expect(isUnitExamLocked(freeProgress, 'g1-unit-3', mockUnits, false, 'sem-1', policy)).toBe(
      false,
    );

    // Track overrides
    expect(
      isTopicLocked(
        fullTermProgress,
        'py-top-1',
        'python',
        mockProgrammingLanguages,
        true,
        'sem-1',
        policy,
      ),
    ).toBe(true);
    expect(
      isTopicCumulativeLocked(
        fullTermProgress,
        'py-top-1',
        'python',
        mockProgrammingLanguages,
        true,
        'sem-1',
        policy,
      ),
    ).toBe(true);
    expect(
      mockProgrammingLanguages.find((l) => l.id === 'html')
        ? isUnitEffectiveTermLocked(
            { id: 'html', gradeId: 'grade-1', semesterId: 'sem-2' },
            'sem-1',
            undefined,
          )
        : false,
    ).toBe(true);

    // Exam overrides
    expect(
      isCumulativeExamLocked(
        fullTermProgress,
        'cum-exam-g1-u1',
        mockCumulativeExams,
        true,
        'sem-1',
        policy,
      ),
    ).toBe(true);
    expect(
      isCumulativeExamLocked(
        freeProgress,
        'cum-exam-g1-u3',
        mockCumulativeExams,
        false,
        'sem-1',
        policy,
      ),
    ).toBe(false);
  });

  it('enforces admin lock/unlock overrides on quiz and materials server authorization', () => {
    const freeStudent: UserAuthContext = {
      id: 'stu-free',
      email: 'free@example.com',
      role: 'student',
      subscription_type: 'none',
      subscribed_unit_ids: '[]',
    };
    const termStudent: UserAuthContext = {
      id: 'stu-term',
      email: 'term@example.com',
      role: 'student',
      subscription_type: 'term',
      subscribed_unit_ids: '["g1-unit-1","g1-unit-2","g1-unit-3","g1-unit-4"]',
    };
    const adminUser: UserAuthContext = {
      id: 'admin-1',
      email: 'admin@codyteens.com',
      role: 'admin',
    };

    const policy: AccessControlPolicy = {
      units: {
        'g1-unit-1': { mode: 'locked', reason: 'تم إغلاق الوحدة 1 مؤقتاً' },
        'g1-unit-3': { mode: 'free_preview' },
      },
      tracks: {
        python: { mode: 'free_preview' },
      },
      exams: {},
    };

    const qG1U1L1 = getQuizDefinition('g1-u1-l1')!;
    const qG1U3L1 = getQuizDefinition('g1-u3-l1')!;
    const qPyTopic1 = getQuizDefinition('py-top-1')!;

    // Guard missing quiz definition cleanly (V7-04)
    const missingQuizRes = authorizeQuiz(adminUser, undefined, 'sem-1', policy);
    expect(missingQuizRes.allowed).toBe(false);
    expect(missingQuizRes.status).toBe(404);
    expect(missingQuizRes.error).toBe('not_found');

    // Locking g1-unit-1 denies even free-preview lesson 1 and term subscribers, while admin stays allowed
    const lockResFree = authorizeQuiz(freeStudent, qG1U1L1, 'sem-1', policy);
    expect(lockResFree.allowed).toBe(false);
    expect(lockResFree.status).toBe(403);
    expect(lockResFree.error).toBe('admin_locked');
    expect(lockResFree.message).toBe('تم إغلاق الوحدة 1 مؤقتاً');

    expect(authorizeQuiz(termStudent, qG1U1L1, 'sem-1', policy).allowed).toBe(false);
    expect(authorizeQuiz(adminUser, qG1U1L1, 'sem-1', policy).allowed).toBe(true);

    // Free-preview on g1-unit-3 opens it to logged-in free student even while sem-1 is active
    expect(authorizeQuiz(freeStudent, qG1U3L1, 'sem-1', policy).allowed).toBe(true);
    // Still requires login for unauthenticated callers
    expect(authorizeQuiz(null, qG1U3L1, 'sem-1', policy).status).toBe(401);

    // Free-preview on python allows logged-in free student without track subscription
    expect(authorizeQuiz(freeStudent, qPyTopic1, 'sem-1', policy).allowed).toBe(true);

    // Default fallback lock reason when custom reason omitted
    const defaultLockRes = authorizeMaterialAccess(termStudent, 'unit-2-summary.pdf', 'sem-1', {
      units: { 'unit-2': { mode: 'locked' } },
      tracks: {},
      exams: {},
    });
    expect(defaultLockRes.allowed).toBe(false);
    expect(defaultLockRes.message).toBe(DEFAULT_ADMIN_LOCK_REASON);

    // Free preview unit PDF succeeds for logged-in free student even during sem-1
    const freePdfRes = authorizeMaterialAccess(
      freeStudent,
      'g1-unit-3-summary.pdf',
      'sem-1',
      policy,
    );
    expect(freePdfRes.allowed).toBe(true);
    expect(freePdfRes.isPublicCacheable).toBe(false);
  });

  it('persists access control policy and updates student grade/subscription via admin APIs', async () => {
    const student = createUser({
      name: 'يوسف طالب',
      email: `admin_ctrl_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-1',
    });
    updateUserSubscription(student.id, 'none', []);

    const studentToken = await signSession(
      {
        id: student.id,
        email: student.email,
        role: 'student',
        name: student.name,
        gradeId: 'grade-1',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    const adminToken = await signSession(
      {
        id: 'admin-main',
        email: 'admin@codyteens.com',
        role: 'admin',
        name: 'مدير النظام',
        gradeId: 'grade-2',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    // Student cannot call access-control PUT or GET
    const deniedGet = await getAccessRoute(
      new NextRequest('http://localhost:3000/api/admin/access-control', {
        headers: { cookie: `${SESSION_COOKIE}=${studentToken}` },
      }),
    );
    expect(deniedGet.status).toBe(403);

    // Admin saves access policy
    const putReq = new NextRequest('http://localhost:3000/api/admin/access-control', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        cookie: `${SESSION_COOKIE}=${adminToken}`,
      },
      body: JSON.stringify({
        policy: {
          units: { 'unit-3': { mode: 'locked', reason: 'صيانة' } },
          tracks: { python: { mode: 'free_preview' } },
          exams: {},
        },
      }),
    });
    const putRes = await putAccessRoute(putReq);
    expect(putRes.status).toBe(200);
    const storedPolicy = getAccessControlPolicy();
    expect(storedPolicy.units['unit-3']).toEqual({ mode: 'locked', reason: 'صيانة' });
    expect(storedPolicy.tracks.python).toEqual({ mode: 'free_preview' });

    // Set directly back clean
    setAccessControlPolicy({ units: {}, tracks: {}, exams: {} });
    expect(getAccessControlPolicy().units).toEqual({});

    // Student cannot PATCH /api/admin/students
    const deniedPatch = await patchStudentRoute(
      new NextRequest('http://localhost:3000/api/admin/students', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
          cookie: `${SESSION_COOKIE}=${studentToken}`,
        },
        body: JSON.stringify({ studentId: student.id, subscriptionType: 'term' }),
      }),
    );
    expect(deniedPatch.status).toBe(403);

    // Admin upgrades student manually to grade-2 with unit-1 & track-python
    const patchReq = new NextRequest('http://localhost:3000/api/admin/students', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        cookie: `${SESSION_COOKIE}=${adminToken}`,
      },
      body: JSON.stringify({
        studentId: student.id,
        gradeId: 'grade-2',
        subscriptionType: 'unit',
        subscribedUnitIds: ['unit-1', 'track-python', 'invalid-id'],
      }),
    });
    const patchRes = await patchStudentRoute(patchReq);
    expect(patchRes.status).toBe(200);
    const patchJson = await patchRes.json();
    expect(patchJson.student.gradeId).toBe('grade-2');
    expect(patchJson.student.subscriptionType).toBe('unit');
    expect(patchJson.student.subscribedUnitIds).toEqual(['unit-1', 'track-python']);

    // Downgrade to none clears units
    const cleared = updateStudentAdminControls(student.id, { subscriptionType: 'none' });
    expect(cleared?.subscriptionType).toBe('none');
    expect(cleared?.subscribedUnitIds).toEqual([]);
  });
});
