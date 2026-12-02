import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  getAdminEmails,
  getAdminEpoch,
  getSessionSecret,
  verifySession,
} from '@/lib/session';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // A missing secret makes every session invalid (fail closed).
  const secret = getSessionSecret();
  const session = secret
    ? await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret)
    : null;

  // 1. Admin routes - require a validly signed session whose role is admin and email is currently authorized.
  // NOTE (2.4): the proxy intentionally does NOT check jti revocation.
  // verifySession must run without database access (the SQLite file is
  // owned by the Node server, not the proxy), so revocation is enforced
  // one layer down: every /api/admin/* route goes through requireAdmin,
  // and every other API route through resolveAuthenticatedSession, both of
  // which reject revoked jtis. A revoked admin token can therefore still
  // render the admin page shell, but no admin data is ever served to it —
  // all admin data comes from those revocation-checked API routes.
  if (pathname.startsWith('/admin')) {
    const adminEmails = getAdminEmails();
    const currentEpoch = await getAdminEpoch();
    const isAuthorizedAdmin =
      Boolean(session && session.role === 'admin') &&
      adminEmails.includes((session?.email || '').trim().toLowerCase()) &&
      // Changing ADMIN_PASSWORD_HASH / ADMIN_PASSWORD invalidates old admin tokens.
      Boolean(currentEpoch && session?.adminEpoch === currentEpoch);
    if (!isAuthorizedAdmin) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      loginUrl.searchParams.set('error', 'admin_required');
      return NextResponse.redirect(loginUrl);
    }
  }

  // 1b. Internal design-system page — development only.
  if (pathname === '/design' && process.env.NODE_ENV === 'production') {
    return new NextResponse('Not Found', { status: 404 });
  }

  // 2. Private student & paid learning content routes
  const isProtectedLearningRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/progress') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/curriculum/lesson') ||
    pathname.startsWith('/curriculum/quiz') ||
    pathname.startsWith('/curriculum/exam') ||
    pathname.startsWith('/curriculum/cumulative') ||
    pathname.startsWith('/programming/topic') ||
    pathname.startsWith('/programming/quiz') ||
    pathname.startsWith('/programming/cumulative');

  if (isProtectedLearningRoute && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/design',
    '/admin/:path*',
    '/admin',
    '/dashboard/:path*',
    '/progress/:path*',
    '/settings/:path*',
    '/curriculum/lesson/:path*',
    '/curriculum/quiz/:path*',
    '/curriculum/exam/:path*',
    '/curriculum/cumulative/:path*',
    '/programming/topic/:path*',
    '/programming/quiz/:path*',
    '/programming/cumulative/:path*',
  ],
};
