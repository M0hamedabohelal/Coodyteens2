export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import path from 'node:path';
import fs from 'node:fs';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { getActiveSemester } from '@/lib/server/academicTermStore';
import { getAccessControlPolicy } from '@/lib/server/accessControlStore';
import { validateOrigin } from '@/lib/server/security';
import { authorizeMaterialAccess } from '@/lib/server/materialsAuth';
import type { UserAuthContext } from '@/lib/server/quizCatalog';

/**
 * Serves real PDFs from public/materials strictly after origin, session,
 * and subscription entitlement checks. Missing or placeholder (<1KB) files return 404.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> },
) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const { filename } = await params;
  if (!filename) {
    return NextResponse.json({ error: 'missing_filename' }, { status: 400 });
  }

  // Sanitize: only allow alphanumeric, dots, hyphens, underscores
  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '');
  if (!safeFilename || safeFilename !== filename || safeFilename.includes('..')) {
    return NextResponse.json({ error: 'invalid_filename' }, { status: 400 });
  }

  // Resolve authenticated user context (checks admin role before student DB lookup)
  const authSession = await resolveAuthenticatedSession(request);

  let userContext: UserAuthContext | null = null;
  if (authSession?.kind === 'admin') {
    userContext = {
      id: authSession.payload.id,
      email: authSession.payload.email,
      role: 'admin',
    };
  } else if (authSession?.kind === 'student') {
    userContext = {
      id: authSession.user.id,
      email: authSession.user.email,
      role: authSession.user.role,
      subscription_type: authSession.user.subscription_type,
      subscribed_unit_ids: authSession.user.subscribed_unit_ids,
    };
  }

  const activeSemester = getActiveSemester();
  const accessPolicy = getAccessControlPolicy();
  const auth = authorizeMaterialAccess(userContext, safeFilename, activeSemester, accessPolicy);
  if (!auth.allowed) {
    return NextResponse.json(
      { error: auth.error || 'forbidden', message: auth.message },
      { status: auth.status },
    );
  }

  // Prevent path traversal
  const materialsDir = path.resolve(process.cwd(), 'public', 'materials');
  const filePath = path.resolve(materialsDir, safeFilename);
  if (!filePath.startsWith(`${materialsDir}${path.sep}`)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  if (!fs.existsSync(filePath)) {
    return NextResponse.json(
      { error: 'not_found', message: 'الملف المطلوب غير موجود.' },
      { status: 404 },
    );
  }

  const stat = fs.statSync(filePath);
  if (!stat.isFile() || stat.size < 1024) {
    return NextResponse.json(
      { error: 'not_found', message: 'الملف المطلوب غير متوفر حالياً.' },
      { status: 404 },
    );
  }

  const fileBuffer = fs.readFileSync(filePath);
  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${safeFilename}"`,
      'Cache-Control': auth.isPublicCacheable
        ? 'public, max-age=3600, stale-while-revalidate=86400'
        : 'private, no-store',
      ...(auth.isPublicCacheable ? {} : { Vary: 'Cookie' }),
    },
  });
}
