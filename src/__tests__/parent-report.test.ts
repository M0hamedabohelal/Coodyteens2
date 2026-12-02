import { describe, it, expect, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import {
  normalizeEgyptWhatsAppPhone,
  buildParentFollowUpMessage,
  buildWhatsAppParentUrl,
} from '@/features/admin/lib/parentReport';
import { GET as getAdminData } from '@/app/api/admin/data/route';
import { signSession, SESSION_COOKIE } from '@/lib/session';
import { createUser, updateUserSubscription, resetTestDbForTesting } from '@/lib/server/db';

describe('Parent Phone Follow-Up Report & Admin Student Exposure', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';

  beforeEach(() => {
    process.env.SESSION_SECRET = secret;
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    resetTestDbForTesting();
  });

  it('normalizes Egyptian parent mobile numbers for WhatsApp', () => {
    expect(normalizeEgyptWhatsAppPhone('01012345678')).toBe('201012345678');
    expect(normalizeEgyptWhatsAppPhone('+20 112-345-6789')).toBe('201123456789');
    expect(normalizeEgyptWhatsAppPhone('01598765432')).toBe('201598765432');
    expect(normalizeEgyptWhatsAppPhone('12345')).toBeNull();
    expect(normalizeEgyptWhatsAppPhone(null)).toBeNull();
  });

  it('builds localized Arabic summary messages and wa.me URLs cleanly', () => {
    const msg = buildParentFollowUpMessage(
      {
        name: 'أحمد محمود',
        gradeId: 'grade-2',
        parentPhone: '01012345678',
        subscriptionType: 'unit',
        subscribedUnitIds: ['unit-1', 'unit-2'],
        createdAt: Date.UTC(2026, 10, 15),
      },
      { 'unit-1': 'الوحدة 1', 'unit-2': 'الوحدة 2' },
    );

    expect(msg).toContain('أحمد محمود');
    expect(msg).toContain('الصف الثاني الثانوي');
    expect(msg).toContain('الوحدة 1، الوحدة 2');

    const waUrl = buildWhatsAppParentUrl({
      name: 'أحمد محمود',
      parentPhone: '01012345678',
    });
    expect(waUrl).toMatch(/^https:\/\/wa\.me\/201012345678\?text=/);

    const noPhoneUrl = buildWhatsAppParentUrl({
      name: 'طالب بدون رقم',
      parentPhone: '',
    });
    expect(noPhoneUrl).toBeNull();
  });

  it('returns studentPhone and parentPhone in /api/admin/data for admin portal', async () => {
    const student = createUser({
      name: 'سارة علي',
      email: `parent_test_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-1',
      studentPhone: '01111111111',
      parentPhone: '01222222222',
    });
    updateUserSubscription(student.id, 'term', ['g1-unit-1', 'g1-unit-2']);

    const adminToken = await signSession(
      {
        id: 'admin-main',
        email: 'admin@codyteens.com',
        role: 'admin',
        name: 'Admin',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    const res = await getAdminData(
      new NextRequest('http://localhost:3000/api/admin/data', {
        headers: {
          host: 'localhost:3000',
          'sec-fetch-site': 'same-origin',
          'sec-fetch-mode': 'cors',
          cookie: `${SESSION_COOKIE}=${adminToken}`,
        },
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    const row = body.users.find((u: { email: string }) => u.email === student.email);
    expect(row).toBeDefined();
    expect(row.studentPhone).toBe('01111111111');
    expect(row.parentPhone).toBe('01222222222');
  });
});
