import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { verifyAdminPassword, timingSafeCompare } from '@/lib/server/adminAuth';
import { hashPassword } from '@/lib/server/db';
import { validateEnvironment } from '@/instrumentation';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/session/route';

describe('Admin Authentication & Hardening (P0-B)', () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = 'test-secret-key-at-least-32-characters-long!';
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_PASSWORD;
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('timingSafeCompare correctly compares equal and non-equal strings', () => {
    expect(timingSafeCompare('secret123', 'secret123')).toBe(true);
    expect(timingSafeCompare('secret123', 'secret124')).toBe(false);
    expect(timingSafeCompare('short', 'much_longer_string')).toBe(false);
    expect(timingSafeCompare('', 'non-empty')).toBe(false);
    expect(timingSafeCompare('', '')).toBe(true);
  });

  it('authenticates with plain ADMIN_PASSWORD via timingSafeCompare', () => {
    process.env.ADMIN_PASSWORD = 'CodyTeens#Rotated2026$k9Xm4Vp8Zw2YrQ!';

    expect(verifyAdminPassword('CodyTeens#Rotated2026$k9Xm4Vp8Zw2YrQ!')).toBe(true);
    expect(verifyAdminPassword('WrongPassword123!')).toBe(false);
    expect(verifyAdminPassword('CodyTeens#Rotated2026')).toBe(false);
    expect(verifyAdminPassword('')).toBe(false);
  });

  it('authenticates with ADMIN_PASSWORD_HASH (scrypt) when provided', () => {
    const rawPass = 'UltraSecure#Admin2026!Password';
    const hash = hashPassword(rawPass);
    process.env.ADMIN_PASSWORD_HASH = hash;
    // Set a different plain password to verify hash takes precedence
    process.env.ADMIN_PASSWORD = 'LegacyPasswordShouldBeIgnored!';

    expect(verifyAdminPassword(rawPass)).toBe(true);
    expect(verifyAdminPassword('WrongPassword!')).toBe(false);
    expect(verifyAdminPassword('LegacyPasswordShouldBeIgnored!')).toBe(false);
    expect(verifyAdminPassword(hash)).toBe(false); // Entering raw hash directly must not work
  });

  it('returns false when no admin password or hash is configured', () => {
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_PASSWORD;

    expect(verifyAdminPassword('any-password')).toBe(false);
  });

  it('returns 500 configuration_error in session route when admin secret is missing', async () => {
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_PASSWORD;

    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@codyteens.com', password: 'SomePassword123!' }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBe('configuration_error');
  });

  it('validates environment secrets strictly in validateEnvironment()', () => {
    // 1. Weak config
    process.env.SESSION_SECRET = 'short';
    process.env.ADMIN_EMAILS = '';
    delete process.env.ADMIN_PASSWORD;
    delete process.env.ADMIN_PASSWORD_HASH;

    const weakResult = validateEnvironment();
    expect(weakResult.valid).toBe(false);
    expect(weakResult.errors.length).toBeGreaterThanOrEqual(3);

    // 2. Strong config with ADMIN_PASSWORD
    process.env.SESSION_SECRET = 'a-very-long-and-secure-session-secret-key-32-chars';
    process.env.ADMIN_EMAILS = 'admin1@codyteens.com, admin2@codyteens.com';
    process.env.ADMIN_PASSWORD = 'StrongAdminPassword123!';

    const strongResult = validateEnvironment();
    expect(strongResult.valid).toBe(true);
    expect(strongResult.errors.length).toBe(0);

    // 3. Strong config with ADMIN_PASSWORD_HASH
    delete process.env.ADMIN_PASSWORD;
    process.env.ADMIN_PASSWORD_HASH = hashPassword('AnotherAdminPass123!');
    const hashResult = validateEnvironment();
    expect(hashResult.valid).toBe(true);
    expect(hashResult.errors.length).toBe(0);
  });
});
