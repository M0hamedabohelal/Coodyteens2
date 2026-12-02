import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '@/app/materials/[filename]/route';
import { signSession, SESSION_COOKIE } from '@/lib/session';
import { createUser, updateUserSubscription, resetTestDbForTesting } from '@/lib/server/db';
import { setActiveSemester } from '@/lib/server/academicTermStore';
import { authorizeMaterialAccess } from '@/lib/server/materialsAuth';
import fs from 'node:fs';
import path from 'node:path';

describe('Materials Authorization & Privacy Cache Rules', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  const origEnv = { ...process.env };
  const tempPdfPath = path.resolve(process.cwd(), 'public', 'materials', 'unit-1-test-summary.pdf');

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = secret;
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    resetTestDbForTesting();
    setActiveSemester('sem-1');

    fs.mkdirSync(path.dirname(tempPdfPath), { recursive: true });
    // Valid size > 1024 bytes for positive delivery check
    fs.writeFileSync(tempPdfPath, Buffer.alloc(1536, 0x25));
  });

  afterEach(() => {
    process.env = { ...origEnv };
    if (fs.existsSync(tempPdfPath)) {
      fs.unlinkSync(tempPdfPath);
    }
  });

  async function makeMaterialRequest(
    filename: string,
    token?: string,
    extraHeaders: Record<string, string> = {},
  ) {
    const headers: Record<string, string> = {
      host: 'localhost:3000',
      'sec-fetch-site': 'same-origin',
      'sec-fetch-mode': 'cors',
      ...extraHeaders,
    };
    if (token) {
      headers.cookie = `${SESSION_COOKIE}=${token}`;
    }
    const req = new NextRequest(`http://localhost:3000/materials/${filename}`, { headers });
    return GET(req, { params: Promise.resolve({ filename }) });
  }

  it('rejects cross-site and null-origin material fetches with 403', async () => {
    const res1 = await makeMaterialRequest('unit-1-test-summary.pdf', undefined, {
      'sec-fetch-site': 'cross-site',
    });
    expect(res1.status).toBe(403);

    const res2 = await makeMaterialRequest('unit-1-test-summary.pdf', undefined, {
      origin: 'null',
    });
    expect(res2.status).toBe(403);
  });

  it('rejects anonymous and non-subscribed students with 401 and 403', async () => {
    const anonRes = await makeMaterialRequest('unit-1-test-summary.pdf');
    expect(anonRes.status).toBe(401);

    const freeStudent = createUser({
      name: 'طالب مجاني',
      email: `mat_free_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    const freeToken = await signSession(
      {
        id: freeStudent.id,
        email: freeStudent.email,
        role: 'student',
        name: freeStudent.name,
        gradeId: 'grade-2',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    const freeRes = await makeMaterialRequest('unit-1-test-summary.pdf', freeToken);
    expect(freeRes.status).toBe(403);
  });

  it('serves unit PDF to subscribed student and admin with private no-store cache headers', async () => {
    const unit1Student = createUser({
      name: 'طالب وحدة 1',
      email: `mat_u1_${Date.now()}@example.com`,
      password: 'ValidPassword123!',
      gradeId: 'grade-2',
    });
    updateUserSubscription(unit1Student.id, 'unit', ['unit-1']);
    const unit1Token = await signSession(
      {
        id: unit1Student.id,
        email: unit1Student.email,
        role: 'student',
        name: unit1Student.name,
        gradeId: 'grade-2',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    // Allowed for purchased unit-1 with strict private cache headers
    const u1Res = await makeMaterialRequest('unit-1-test-summary.pdf', unit1Token);
    expect(u1Res.status).toBe(200);
    expect(u1Res.headers.get('cache-control')).toBe('private, no-store');
    expect(u1Res.headers.get('vary')).toBe('Cookie');

    // Denied for unpurchased unit-2 or unmapped general material
    const u2Res = await makeMaterialRequest('unit-2-secret.pdf', unit1Token);
    expect(u2Res.status).toBe(403);

    const adminToken = await signSession(
      {
        id: 'admin-main',
        email: 'admin@codyteens.com',
        role: 'admin',
        name: 'مشرف',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );
    const adminRes = await makeMaterialRequest('unit-1-test-summary.pdf', adminToken);
    expect(adminRes.status).toBe(200);

    const missingAdminRes = await makeMaterialRequest('does-not-exist.pdf', adminToken);
    expect(missingAdminRes.status).toBe(404);
  });

  it('enforces term lock on Grade 1 Term 2 materials during Term 1', () => {
    const termStudent = {
      id: 'u-term',
      email: 't@example.com',
      role: 'student' as const,
      subscription_type: 'term',
      subscribed_unit_ids: '["g1-unit-1","g1-unit-2"]',
    };
    const sem1LockedRes = authorizeMaterialAccess(termStudent, 'g1-unit-3-summary.pdf', 'sem-1');
    expect(sem1LockedRes.allowed).toBe(false);
    expect(sem1LockedRes.status).toBe(403);

    const sem2OpenRes = authorizeMaterialAccess(termStudent, 'g1-unit-3-summary.pdf', 'sem-2');
    expect(sem2OpenRes.allowed).toBe(true);
    expect(sem2OpenRes.status).toBe(200);
  });
});
