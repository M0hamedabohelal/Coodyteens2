export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';

export async function GET() {
  const timestamp = new Date().toISOString();
  try {
    const row = getDb().prepare('SELECT 1 AS ok').get() as { ok?: number } | undefined;
    if (!row || row.ok !== 1) {
      return NextResponse.json(
        { ok: false, status: 'unhealthy', db: 'error', timestamp },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        status: 'healthy',
        db: 'connected',
        uptimeSeconds: Math.round(process.uptime()),
        timestamp,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, status: 'unhealthy', db: 'error', timestamp },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
