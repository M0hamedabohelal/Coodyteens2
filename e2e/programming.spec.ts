import { test, expect } from '@playwright/test';

test.describe('E2E 4 — programming flows', () => {
  test('Flow 4: Route-scoped CSP & opaque-origin code runner sandbox blocks internal APIs', async ({
    page,
    request,
  }) => {
    const homeRes = await request.get('/');
    const homeCsp = homeRes.headers()['content-security-policy'] || '';
    expect(homeCsp).toContain("worker-src 'self'");
    expect(homeCsp).not.toContain("'unsafe-eval'");
    expect(homeCsp).not.toContain("'wasm-unsafe-eval'");
    expect(homeCsp).not.toContain('cdn.jsdelivr.net');

    const loginRes = await request.get('/login');
    const loginCsp = loginRes.headers()['content-security-policy'] || '';
    expect(loginCsp).not.toContain("'unsafe-eval'");

    const playgroundRes = await request.get('/playground');
    const playgroundCsp = playgroundRes.headers()['content-security-policy'] || '';
    expect(playgroundCsp).toContain("'unsafe-eval'");
    expect(playgroundCsp).toContain("'wasm-unsafe-eval'");
    expect(playgroundCsp).toContain('cdn.jsdelivr.net');

    // Monitor network requests to prove sandboxed student code never hits /api/admin/data
    const apiAdminRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/api/admin')) apiAdminRequests.push(req.url());
    });

    // Soft-navigate from / -> /playground to verify SPA navigation keeps sandbox functional
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('a[href="/playground"]').first().click();
    await page.waitForURL('**/playground', { timeout: 10000 });

    const runButton = page.getByRole('button', { name: 'تشغيل' });
    await runButton.waitFor({ state: 'visible', timeout: 10000 });

    // Switch to JavaScript tab inside UniversalCodeEditor
    await page.getByRole('button', { name: /JavaScript/i }).click();
    const editor = page.locator('textarea').first();
    await editor.fill(
      'console.log("origin=" + self.location.origin);\n' +
        'try {\n' +
        '  var x = new XMLHttpRequest();\n' +
        '  x.open("GET", "/api/admin/data", false);\n' +
        '  x.send();\n' +
        '  console.log("status=" + x.status);\n' +
        '} catch (e) {\n' +
        '  console.log("blocked=" + e.name);\n' +
        '}',
    );

    await runButton.click();
    await expect(page.getByText('origin=null')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/blocked=SyntaxError|blocked=SecurityError/)).toBeVisible({
      timeout: 5000,
    });
    expect(apiAdminRequests).toEqual([]);
  });
});
