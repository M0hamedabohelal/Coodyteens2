import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { validateOrigin } from '@/lib/server/security';
import { GET as getSubscription, POST as postSubscription } from '@/app/api/subscription/route';
import { GET as getSession, POST as postSession } from '@/app/api/auth/session/route';
import { GET as getAdminData } from '@/app/api/admin/data/route';
import { POST as postAdminPricing } from '@/app/api/admin/pricing/route';
import { GET as getAdminTerm, POST as postAdminTerm } from '@/app/api/admin/term/route';
import { GET as getAdminStudents } from '@/app/api/admin/students/route';
import {
  GET as getAdminVouchers,
  POST as postAdminVouchers,
  PATCH as patchAdminVouchers,
} from '@/app/api/admin/vouchers/route';
import {
  GET as getPaymentOrders,
  POST as postPaymentOrders,
} from '@/app/api/payments/orders/route';
import nextConfig from '../../next.config';

describe('Server Fetch-Metadata & Origin Hardening (V5-03)', () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = 'test-secret-key-at-least-32-characters-long!';
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    process.env.ADMIN_PASSWORD = 'StrongAdminPassword123!';
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('rejects Sec-Fetch-Site: cross-site across all sensitive routes with 403', async () => {
    const crossSiteHeaders = {
      host: 'localhost:3000',
      'sec-fetch-site': 'cross-site',
      'sec-fetch-mode': 'cors',
    };

    const checks = [
      await getSubscription(
        new NextRequest('http://localhost:3000/api/subscription', { headers: crossSiteHeaders }),
      ),
      await postSubscription(
        new NextRequest('http://localhost:3000/api/subscription', {
          method: 'POST',
          headers: crossSiteHeaders,
        }),
      ),
      await getSession(
        new NextRequest('http://localhost:3000/api/auth/session', { headers: crossSiteHeaders }),
      ),
      await postSession(
        new NextRequest('http://localhost:3000/api/auth/session', {
          method: 'POST',
          headers: crossSiteHeaders,
        }),
      ),
      await getAdminData(
        new NextRequest('http://localhost:3000/api/admin/data', { headers: crossSiteHeaders }),
      ),
      await postAdminPricing(
        new NextRequest('http://localhost:3000/api/admin/pricing', {
          method: 'POST',
          headers: crossSiteHeaders,
        }),
      ),
      await getAdminTerm(
        new NextRequest('http://localhost:3000/api/admin/term', { headers: crossSiteHeaders }),
      ),
      await postAdminTerm(
        new NextRequest('http://localhost:3000/api/admin/term', {
          method: 'POST',
          headers: crossSiteHeaders,
        }),
      ),
      await getAdminStudents(
        new NextRequest('http://localhost:3000/api/admin/students', { headers: crossSiteHeaders }),
      ),
      await getAdminVouchers(
        new NextRequest('http://localhost:3000/api/admin/vouchers', { headers: crossSiteHeaders }),
      ),
      await postAdminVouchers(
        new NextRequest('http://localhost:3000/api/admin/vouchers', {
          method: 'POST',
          headers: crossSiteHeaders,
        }),
      ),
      await patchAdminVouchers(
        new NextRequest('http://localhost:3000/api/admin/vouchers', {
          method: 'PATCH',
          headers: crossSiteHeaders,
        }),
      ),
      await getPaymentOrders(
        new NextRequest('http://localhost:3000/api/payments/orders', { headers: crossSiteHeaders }),
      ),
      await postPaymentOrders(
        new NextRequest('http://localhost:3000/api/payments/orders', {
          method: 'POST',
          headers: crossSiteHeaders,
        }),
      ),
    ];

    for (const res of checks) {
      expect(res.status).toBe(403);
    }
  });

  it('rejects opaque Origin: null (from sandboxed iframe) and no-cors mode', () => {
    const nullOriginReq = new NextRequest('http://localhost:3000/api/admin/data', {
      headers: { host: 'localhost:3000', origin: 'null' },
    });
    expect(validateOrigin(nullOriginReq)).toBe(false);

    const noCorsReq = new NextRequest('http://localhost:3000/api/admin/data', {
      headers: {
        host: 'localhost:3000',
        'sec-fetch-site': 'same-origin',
        'sec-fetch-mode': 'no-cors',
      },
    });
    expect(validateOrigin(noCorsReq)).toBe(false);

    const mutatingNavigateReq = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        'sec-fetch-site': 'same-origin',
        'sec-fetch-mode': 'navigate',
      },
    });
    expect(validateOrigin(mutatingNavigateReq)).toBe(false);

    const mutatingNoneSiteReq = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      headers: { host: 'localhost:3000', 'sec-fetch-site': 'none', 'sec-fetch-mode': 'cors' },
    });
    expect(validateOrigin(mutatingNoneSiteReq)).toBe(false);
  });

  it('allows legitimate same-origin fetch requests', () => {
    const validReq = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        'sec-fetch-site': 'same-origin',
        'sec-fetch-mode': 'cors',
      },
    });
    expect(validateOrigin(validReq)).toBe(true);
  });

  it('scopes unsafe-eval, wasm-unsafe-eval, and jsdelivr CDN CSP strictly to runner routes', async () => {
    const rules = await nextConfig.headers!();
    const globalRule = rules.find((r) => r.source === '/(.*)');
    const playgroundRule = rules.find((r) => r.source === '/playground');
    const programmingRule = rules.find((r) => r.source === '/programming/:path*');
    const sandboxRule = rules.find((r) => r.source === '/sandbox/runner.html');

    expect(globalRule).toBeDefined();
    expect(playgroundRule).toBeDefined();
    expect(programmingRule).toBeDefined();
    expect(sandboxRule).toBeDefined();

    const globalCsp =
      globalRule!.headers.find((h) => h.key === 'Content-Security-Policy')?.value || '';
    const playgroundCsp =
      playgroundRule!.headers.find((h) => h.key === 'Content-Security-Policy')?.value || '';
    const sandboxCsp =
      sandboxRule!.headers.find((h) => h.key === 'Content-Security-Policy')?.value || '';

    expect(globalCsp).toContain("worker-src 'self';");
    expect(globalCsp).not.toContain("worker-src 'self' blob:");
    expect(globalCsp).not.toContain("'unsafe-wasm'");
    expect(globalCsp).not.toContain("'wasm-unsafe-eval'");
    expect(globalCsp).not.toContain('cdn.jsdelivr.net');
    expect(globalCsp).not.toContain("'unsafe-eval'");

    expect(playgroundCsp).toContain("'unsafe-eval'");
    expect(playgroundCsp).toContain("'wasm-unsafe-eval'");
    expect(playgroundCsp).toContain('cdn.jsdelivr.net');
    expect(sandboxCsp).toContain("frame-ancestors 'self'");
  });
});
