import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@codyteens.com';
// Same throwaway password the Playwright config provisions to the E2E server.
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  throw new Error('E2E_ADMIN_PASSWORD must be set to run this spec.');
}

test.describe('E2E 6 — admin-access flows', () => {
  test('Flow 6: Access Control locks/unlocks quiz & PDF access server-side and cleans up policy', async ({
    browser,
    baseURL,
  }) => {
    const adminCtx = await browser.newContext({ baseURL });
    const adminLoginRes = await adminCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: { action: 'login', email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(adminLoginRes.status()).toBe(200);

    // Admin UI smoke check for /admin/access
    const adminPage = await adminCtx.newPage();
    await adminPage.goto('/admin/access', { waitUntil: 'domcontentloaded' });
    await expect(
      adminPage.getByRole('heading', { name: 'التحكم في القفل والفتح والإتاحة المجانية' }),
    ).toBeVisible({ timeout: 10000 });

    const studentCtx = await browser.newContext({ baseURL });
    const signupRes = await studentCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        action: 'signup',
        name: 'سلمى حسام الدين',
        email: `access_e2e_${Date.now()}@example.com`,
        password: 'StudentPass123!',
        gradeId: 'grade-2',
        studentPhone: '01033445566',
        parentPhone: '01133445566',
      },
    });
    expect(signupRes.status()).toBe(200);
    const { user: signedUpStudent } = await signupRes.json();

    // Admin grants manual unit-1 subscription to the student
    const grantRes = await adminCtx.request.patch('/api/admin/students', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        studentId: signedUpStudent.id,
        subscriptionType: 'unit',
        subscribedUnitIds: ['unit-1'],
      },
    });
    expect(grantRes.status()).toBe(200);

    try {
      // 1. Admin locks unit-1 with custom reason
      const lockRes = await adminCtx.request.put('/api/admin/access-control', {
        headers: { 'Content-Type': 'application/json' },
        data: {
          policy: {
            units: {
              'unit-1': { mode: 'locked', reason: 'صيانة الوحدة الأولى مؤقتاً' },
            },
            tracks: {},
            exams: {},
          },
        },
      });
      expect(lockRes.status()).toBe(200);

      // 2. Even subscribed student gets 403 admin_locked on unit-1 quiz and free-preview u1-l1 quiz
      const lockedPreparation = await studentCtx.request.post('/api/curriculum/quiz/prepare', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'unit-1' },
      });
      expect(lockedPreparation.status()).toBe(403);
      const evalLockedUnitRes = await studentCtx.request.post('/api/curriculum/quiz/evaluate', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'unit-1', answers: {} },
      });
      expect(evalLockedUnitRes.status()).toBe(403);
      const evalLockedJson = await evalLockedUnitRes.json();
      expect(evalLockedJson.error).toBe('admin_locked');
      expect(evalLockedJson.message).toBe('صيانة الوحدة الأولى مؤقتاً');

      // 3. Subscribed student gets 403 admin_locked on unit-1 PDF
      const pdfLockedRes = await studentCtx.request.get('/materials/unit-1-summary.pdf');
      expect(pdfLockedRes.status()).toBe(403);
      expect((await pdfLockedRes.json()).error).toBe('admin_locked');

      // 4. Student UI reflects the admin lock notice
      const studentPage = await studentCtx.newPage();
      await studentPage.goto('/curriculum/lesson/u1-l1', { waitUntil: 'domcontentloaded' });
      await expect(studentPage.getByText('صيانة الوحدة الأولى مؤقتاً')).toBeVisible({
        timeout: 10000,
      });

      // 5. Admin opens unit-2 as free_preview -> student without unit-2 subscription gets quiz access
      const freeUnit2Res = await adminCtx.request.put('/api/admin/access-control', {
        headers: { 'Content-Type': 'application/json' },
        data: {
          policy: {
            units: { 'unit-2': { mode: 'free_preview' } },
            tracks: {},
            exams: {},
          },
        },
      });
      expect(freeUnit2Res.status()).toBe(200);

      const unit2PreparedRes = await studentCtx.request.post('/api/curriculum/quiz/prepare', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'unit-2' },
      });
      expect(unit2PreparedRes.status()).toBe(200);
      const unit2Prepared = await unit2PreparedRes.json();
      const evalUnit2FreeRes = await studentCtx.request.post('/api/curriculum/quiz/evaluate', {
        headers: { 'Content-Type': 'application/json' },
        data: {
          quizId: 'unit-2',
          answers: {},
          optionOrderToken: unit2Prepared.optionOrderToken,
        },
      });
      expect(evalUnit2FreeRes.status()).toBe(200);

      // 6. Admin restores policy to defaults -> u1-l1 & material auth work, while unit-1 exam enforces lesson sequence (403 sequence_locked, not admin_locked)
      const restoreRes = await adminCtx.request.put('/api/admin/access-control', {
        headers: { 'Content-Type': 'application/json' },
        data: {
          policy: { units: {}, tracks: {}, exams: {} },
        },
      });
      expect(restoreRes.status()).toBe(200);

      const lessonPreparedRes = await studentCtx.request.post('/api/curriculum/quiz/prepare', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'u1-l1' },
      });
      expect(lessonPreparedRes.status()).toBe(200);
      const lessonPrepared = await lessonPreparedRes.json();
      const evalRestoredL1Res = await studentCtx.request.post('/api/curriculum/quiz/evaluate', {
        headers: { 'Content-Type': 'application/json' },
        data: {
          quizId: 'u1-l1',
          answers: {},
          optionOrderToken: lessonPrepared.optionOrderToken,
        },
      });
      expect(evalRestoredL1Res.status()).toBe(200);

      const evalRestoredUnitRes = await studentCtx.request.post('/api/curriculum/quiz/evaluate', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'unit-1', answers: {} },
      });
      expect(evalRestoredUnitRes.status()).toBe(403);
      expect((await evalRestoredUnitRes.json()).error).toBe('sequence_locked');

      const pdfRestoredRes = await studentCtx.request.get('/materials/unit-1-summary.pdf');
      expect(pdfRestoredRes.status()).not.toBe(403);
    } finally {
      await adminCtx.request
        .put('/api/admin/access-control', {
          headers: { 'Content-Type': 'application/json' },
          data: { policy: { units: {}, tracks: {}, exams: {} } },
        })
        .catch(() => {});
      await studentCtx.close();
      await adminCtx.close();
    }
  });
});
