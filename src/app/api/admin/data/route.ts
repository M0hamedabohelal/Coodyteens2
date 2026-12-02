import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import { getAdminStats } from '@/lib/server/adminStats';
import { validateOrigin } from '@/lib/server/security';

/**
 * P1-B: Admin dashboard data — now reads exclusively from SQLite.
 * No more data inconsistency between store.json and the database.
 */
export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  const data = await getAdminStats();

  return NextResponse.json(data);
}
