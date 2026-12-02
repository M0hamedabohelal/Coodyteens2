import { test, expect } from '@playwright/test';

test.describe('E2E 3 — quiz flows', () => {
  test('Flow 3: Quiz submission on free preview passes, unpaid unit exam returns 403', async ({
    browser,
    baseURL,
  }) => {
    const ctx = await browser.newContext({ baseURL });
    const signupRes = await ctx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        action: 'signup',
        name: 'ريم طارق حسن',
        email: `quiz_${Date.now()}@example.com`,
        password: 'StudentPass123!',
        gradeId: 'grade-2',
        studentPhone: '01099887766',
        parentPhone: '01199887766',
      },
    });
    expect(signupRes.status()).toBe(200);

    const page = await ctx.newPage();
    await page.goto('/curriculum/quiz/u1-l1', { waitUntil: 'domcontentloaded' });
    await page.locator('[role="radiogroup"]').waitFor({ state: 'visible', timeout: 10000 });

    // Answer all questions sequentially in UI and submit
    for (let step = 0; step < 10; step++) {
      await page.locator('[role="radio"]').first().click();
      const nextBtn = page.getByRole('button', { name: 'السؤال التالي' });
      if (await nextBtn.isVisible()) {
        await nextBtn.click();
      } else {
        await page.getByRole('button', { name: 'تسليم الإجابات' }).click();
        break;
      }
    }

    await page.getByRole('button', { name: 'نعم، تسليم الاختبار' }).click();
    await expect(page.getByText(/^\d+%$/).first()).toBeVisible({ timeout: 10000 });

    // Unpaid unit-3 exam must be denied server-side with 403
    const deniedRes = await ctx.request.post('/api/curriculum/quiz/evaluate', {
      headers: { 'Content-Type': 'application/json' },
      data: { quizId: 'unit-3', answers: {} },
    });
    expect(deniedRes.status()).toBe(403);
    await ctx.close();
  });
});
