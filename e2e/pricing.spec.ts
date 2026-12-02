import { test, expect } from '@playwright/test';

test.describe('E2E 5 — pricing flows', () => {
  test('Flow 5: authenticated student clicking subscribe before hydration finishes never lands on /signup', async ({
    browser,
    baseURL,
  }) => {
    const studentCtx = await browser.newContext({ baseURL });
    const signupRes = await studentCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        action: 'signup',
        name: 'ليلى عادل محمود',
        email: `race_${Date.now()}@example.com`,
        password: 'StudentPass123!',
        gradeId: 'grade-1',
        studentPhone: '01022334455',
        parentPhone: '01122334455',
      },
    });
    expect(signupRes.status()).toBe(200);

    const page = await studentCtx.newPage();
    let releaseSession!: () => void;
    const sessionGate = new Promise<void>((resolve) => {
      releaseSession = resolve;
    });

    await page.route('**/api/auth/session', async (route) => {
      if (route.request().method() === 'GET') {
        await sessionGate;
      }
      await route.continue();
    });

    const sessionReqPromise = page.waitForRequest(
      (req) => req.url().includes('/api/auth/session') && req.method() === 'GET',
    );
    await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
    await sessionReqPromise;

    const subscribeBtn = page.getByRole('button', { name: /الاشتراك/ }).first();
    // While /api/auth/session is still in flight, subscribe CTA must be disabled and forced clicks must not leave /pricing
    await expect(subscribeBtn).toBeDisabled();
    await subscribeBtn.click({ force: true });
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole('button', { name: 'كود السنتر' })).toHaveCount(0);

    releaseSession();
    await expect(subscribeBtn).toBeEnabled({ timeout: 10000 });
    await subscribeBtn.click();
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole('button', { name: 'كود السنتر' })).toBeVisible({ timeout: 10000 });
    await studentCtx.close();

    // Verify guest behavior stays intact: unauthenticated visitor clicking subscribe still navigates to /signup?next=/pricing
    const guestCtx = await browser.newContext({ baseURL });
    const guestPage = await guestCtx.newPage();
    await guestPage.goto('/pricing', { waitUntil: 'domcontentloaded' });
    const guestSubscribeBtn = guestPage.getByRole('button', { name: /الاشتراك/ }).first();
    await expect(guestSubscribeBtn).toBeEnabled({ timeout: 10000 });
    await guestSubscribeBtn.click();
    await guestPage.waitForURL('**/signup?next=/pricing', { timeout: 10000 });
    await guestCtx.close();
  });
});
