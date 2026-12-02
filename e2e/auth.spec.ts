import { test, expect } from '@playwright/test';

test.describe('E2E 1 — auth flows', () => {
  test('Flow 1: /api/health, student signup, and hydrated /dashboard transition', async ({
    page,
    request,
  }) => {
    const healthRes = await request.get('/api/health');
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.ok).toBe(true);
    expect(healthJson.db).toBe('connected');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    const uniqueEmail = `e2e_student_${Date.now()}@example.com`;
    await page.goto('/signup', { waitUntil: 'domcontentloaded' });
    await page.fill('#signup-name', 'يوسف أحمد محمد');
    await page.fill('#signup-email', uniqueEmail);
    await page.fill('#signup-student-phone', '01012345678');
    await page.fill('#signup-parent-phone', '01187654321');
    await page.getByRole('button', { name: 'الصف الثاني الثانوي' }).click();
    await page.fill('#signup-password', 'StrongStudent123!');
    await page.fill('#signup-confirm-password', 'StrongStudent123!');
    await page.getByRole('button', { name: 'إنشاء الحساب وبدء التعلم' }).click();

    await page.waitForURL('**/dashboard', { timeout: 15000 });
    await expect(page.getByText('يوسف')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('جاري التحقق من الجلسة...')).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
