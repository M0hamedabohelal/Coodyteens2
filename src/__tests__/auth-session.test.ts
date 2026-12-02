import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/session/route';
import { SESSION_COOKIE } from '@/lib/session';

describe('Auth Session & Security (P0-1, P0-2, P1-1, P1-3)', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  process.env.SESSION_SECRET = secret;
  process.env.ADMIN_EMAILS = 'admin@motafawweq.edu.eg';
  process.env.ADMIN_PASSWORD = 'MockAdminPassword#UnitTestingOnly123!';

  it('rejects invalid email format with 400', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({ email: 'not-an-email', password: 'password123' }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('rejects short password (< 6 chars) with 400', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({ email: 'student@example.com', password: '123' }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('rejects CSRF foreign origin with 403', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({ email: 'student@example.com', password: 'password123' }),
      headers: {
        'Content-Type': 'application/json',
        host: 'localhost:3000',
        origin: 'https://evil.com',
      },
    });
    const res = await POST(req);
    expect(res.status).toBe(403);
  });

  it('rejects non-existent student login with 401', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({ email: 'unregistered.user@example.com', password: 'password123' }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('creates student account on signup and sets session cookie', async () => {
    const randomEmail = `student_${Date.now()}@example.com`;
    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({
        action: 'signup',
        name: 'طالب اختباري جديد',
        email: randomEmail,
        password: 'ValidPassword123!',
        gradeId: 'grade-2',
        studentPhone: '01012345678',
        parentPhone: '01123456789',
      }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.user).toBeDefined();
    expect(body.user.email).toBe(randomEmail);
    expect(body.user.role).toBe('student');

    const cookieHeader = res.headers.get('set-cookie');
    expect(cookieHeader).toContain(SESSION_COOKIE);

    // Now test login with wrong password for this user -> 401
    const wrongLoginReq = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({ email: randomEmail, password: 'WrongPassword123' }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });
    const wrongLoginRes = await POST(wrongLoginReq);
    expect(wrongLoginRes.status).toBe(401);

    // Test login with correct password -> 200
    const correctLoginReq = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({ email: randomEmail, password: 'ValidPassword123!' }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });
    const correctLoginRes = await POST(correctLoginReq);
    expect(correctLoginRes.status).toBe(200);
  });

  it('admin login succeeds with exact ADMIN_PASSWORD', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({
        email: 'admin@motafawweq.edu.eg',
        password: 'MockAdminPassword#UnitTestingOnly123!',
      }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.user.role).toBe('admin');
  });

  it('admin login fails with wrong password -> 401', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({
        email: 'admin@motafawweq.edu.eg',
        password: 'WrongPassword!',
      }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('rejects invalid gradeId on signup with 400 (P2)', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({
        action: 'signup',
        name: 'طالب تجريبي',
        email: 'grade99@student.edu.eg',
        password: 'Password123!',
        gradeId: 'grade-99',
      }),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe('invalid_grade_id');
  });

  it('rate limits login attempts even when rotating X-Forwarded-For (P1-A)', async () => {
    const targetEmail = 'bruteforcetest@student.edu.eg';

    // 5 failed login attempts with rotated XFF
    for (let i = 1; i <= 5; i++) {
      const req = new NextRequest('http://localhost:3000/api/auth/session', {
        method: 'POST',
        body: JSON.stringify({
          email: targetEmail,
          password: `WrongPass${i}!`,
        }),
        headers: {
          'Content-Type': 'application/json',
          host: 'localhost:3000',
          'x-forwarded-for': `192.168.1.${i}`,
        },
      });
      const res = await POST(req);
      expect(res.status).toBe(401);
    }

    // 6th attempt must be 429
    const req6 = new NextRequest('http://localhost:3000/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({
        email: targetEmail,
        password: 'AnotherWrongPass!',
      }),
      headers: {
        'Content-Type': 'application/json',
        host: 'localhost:3000',
        'x-forwarded-for': '192.168.1.99',
      },
    });
    const res6 = await POST(req6);
    expect(res6.status).toBe(429);
    expect(res6.headers.get('Retry-After')).toBeTruthy();
  });
});
