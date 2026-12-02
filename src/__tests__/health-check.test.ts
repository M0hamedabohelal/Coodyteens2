import { describe, it, expect, beforeEach } from 'vitest';
import { GET } from '@/app/api/health/route';
import { resetTestDbForTesting } from '@/lib/server/db';

describe('Health Check Endpoint (/api/health)', () => {
  beforeEach(() => {
    resetTestDbForTesting();
  });

  it('returns 200 healthy status with SQLite connectivity confirmation and no-store cache', async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');

    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.status).toBe('healthy');
    expect(body.db).toBe('connected');
    expect(typeof body.uptimeSeconds).toBe('number');
    expect(typeof body.timestamp).toBe('string');
  });
});
