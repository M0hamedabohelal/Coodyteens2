import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@codyteens.com';
// Same throwaway password the Playwright config provisions to the E2E server.
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  throw new Error('E2E_ADMIN_PASSWORD must be set to run this spec.');
}

test.describe('E2E 2 — payments flows', () => {
  test('Flow 2: Admin voucher CRUD batch + /admin/vouchers UI + student redemption in CheckoutModal', async ({
    browser,
    baseURL,
  }) => {
    // 1. Admin creates voucher via API and inspects /admin/vouchers UI
    const adminCtx = await browser.newContext({ baseURL });
    const adminLoginRes = await adminCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: { action: 'login', email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(adminLoginRes.status()).toBe(200);

    const createVoucherRes = await adminCtx.request.post('/api/admin/vouchers', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        count: 1,
        prefix: 'E2EU2',
        plan: 'unit',
        gradeId: 'grade-2',
        unitIds: ['unit-2'],
        maxUses: 2,
      },
    });
    expect(createVoucherRes.status()).toBe(201);
    const createdVoucher = (await createVoucherRes.json()).vouchers[0];
    const generatedCode: string = createdVoucher.code;

    const adminPage = await adminCtx.newPage();
    await adminPage.goto('/admin/vouchers', { waitUntil: 'domcontentloaded' });
    await expect(adminPage.getByText(generatedCode)).toBeVisible({ timeout: 10000 });
    await expect(adminPage.getByRole('link', { name: /تصدير CSV/ })).toBeVisible();
    await adminCtx.close();

    // 2. Student signs up and redeems the generated code via /pricing CheckoutModal
    const studentCtx = await browser.newContext({ baseURL });
    const studentEmail = `redeemer_${Date.now()}@example.com`;
    const signupRes = await studentCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        action: 'signup',
        name: 'عمر خالد علي',
        email: studentEmail,
        password: 'StudentPass123!',
        gradeId: 'grade-2',
        studentPhone: '01212345678',
        parentPhone: '01512345678',
      },
    });
    expect(signupRes.status()).toBe(200);

    const page = await studentCtx.newPage();
    await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
    // Open checkout from visible subscription CTA -> pick Code tab -> redeem voucher
    await page
      .getByRole('button', { name: /الاشتراك/ })
      .first()
      .click();
    await page.getByRole('button', { name: 'كود السنتر' }).click();
    await page.locator('input[placeholder*="CW-2026"]').fill(generatedCode);
    await page.getByRole('button', { name: 'تفعيل الاشتراك بالكود فوراً' }).click();

    await expect(page.getByText('تم تفعيل اشتراكك بنجاح')).toBeVisible({ timeout: 10000 });

    const subRes = await studentCtx.request.get('/api/subscription');
    expect(subRes.status()).toBe(200);
    const subJson = await subRes.json();
    expect(subJson.subscriptionType).toBe('unit');
    expect(subJson.subscribedUnitIds).toContain('unit-2');
    await studentCtx.close();
  });
});
