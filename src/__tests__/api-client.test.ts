import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  apiClient,
  apiFetch,
  getApiBaseUrl,
  resolveApiUrl,
} from '@/lib/client/api';

function jsonResponse(body: unknown, status = 200): Response {
  const text = body === undefined ? '' : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => text,
    json: async () => body,
  } as Response;
}

describe('central API client', () => {
  const origBaseUrl = process.env.NEXT_PUBLIC_API_URL;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn(async () => jsonResponse({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (origBaseUrl === undefined) {
      delete process.env.NEXT_PUBLIC_API_URL;
    } else {
      process.env.NEXT_PUBLIC_API_URL = origBaseUrl;
    }
  });

  describe('base URL resolution', () => {
    it('keeps same-origin /api paths untouched when no base URL is set', () => {
      delete process.env.NEXT_PUBLIC_API_URL;
      expect(getApiBaseUrl()).toBe('');
      expect(resolveApiUrl('/api/pricing')).toBe('/api/pricing');
    });

    it('prefixes the configured base URL and strips its trailing slash', () => {
      process.env.NEXT_PUBLIC_API_URL = 'https://api.codyteens.edu.eg/';
      expect(resolveApiUrl('/api/pricing')).toBe('https://api.codyteens.edu.eg/api/pricing');
    });

    it('passes absolute URLs through untouched', () => {
      process.env.NEXT_PUBLIC_API_URL = 'https://api.codyteens.edu.eg';
      expect(resolveApiUrl('https://other.example.com/api/x')).toBe(
        'https://other.example.com/api/x',
      );
    });
  });

  describe('apiFetch', () => {
    it('always sends credentials include and passes init options through', async () => {
      delete process.env.NEXT_PUBLIC_API_URL;
      const res = await apiFetch('/api/pricing', { cache: 'no-store' });
      expect(res.ok).toBe(true);
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/pricing',
        expect.objectContaining({ credentials: 'include', cache: 'no-store' }),
      );
    });

    it('prefixes the base URL when NEXT_PUBLIC_API_URL is set', async () => {
      process.env.NEXT_PUBLIC_API_URL = 'https://api.codyteens.edu.eg';
      await apiFetch('/api/progress', { cache: 'no-store' });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.codyteens.edu.eg/api/progress',
        expect.objectContaining({ credentials: 'include' }),
      );
    });

    it('serializes plain-object bodies as JSON with a JSON content type', async () => {
      await apiFetch('/api/auth/session', {
        method: 'POST',
        body: { action: 'login', email: 'a@b.c' },
      });
      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(init.method).toBe('POST');
      expect(init.body).toBe(JSON.stringify({ action: 'login', email: 'a@b.c' }));
      expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
      expect(init.credentials).toBe('include');
    });

    it('leaves string bodies and explicit content types alone', async () => {
      await apiFetch('/api/x', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: 'raw',
      });
      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(init.body).toBe('raw');
      expect(new Headers(init.headers).get('Content-Type')).toBe('text/plain');
    });

    it('keeps an abort signal on the request', async () => {
      const controller = new AbortController();
      await apiFetch('/api/auth/session', { signal: controller.signal });
      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(init.signal).toBe(controller.signal);
    });
  });

  describe('apiClient', () => {
    it('get returns the parsed JSON body', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse({ pricing: { a: 1 } }));
      await expect(apiClient.get<{ pricing: { a: number } }>('/api/pricing')).resolves.toEqual({
        pricing: { a: 1 },
      });
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/pricing',
        expect.objectContaining({ method: 'GET', credentials: 'include' }),
      );
    });

    it('post/patch/del send the right method with a JSON body', async () => {
      await apiClient.post('/api/subscription', { action: 'redeem', code: 'CODY1' });
      await apiClient.patch('/api/admin/vouchers', { code: 'CODY1', isActive: false });
      await apiClient.del('/api/auth/session');
      const calls = fetchMock.mock.calls as Array<[string, RequestInit]>;
      expect(calls[0][1].method).toBe('POST');
      expect(calls[0][1].body).toBe(JSON.stringify({ action: 'redeem', code: 'CODY1' }));
      expect(calls[1][1].method).toBe('PATCH');
      expect(calls[1][1].body).toBe(JSON.stringify({ code: 'CODY1', isActive: false }));
      expect(calls[2][1].method).toBe('DELETE');
      expect(calls[2][0]).toBe('/api/auth/session');
    });

    it('throws a typed ApiError with status and the server message on non-OK', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'كود الشحن غير صالح.' }, 400));
      const error = await apiClient
        .post('/api/subscription', { code: 'BAD' })
        .catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toBeInstanceOf(Error);
      const apiError = error as ApiError;
      expect(apiError.status).toBe(400);
      expect(apiError.message).toBe('كود الشحن غير صالح.');
      expect(apiError.body).toEqual({ message: 'كود الشحن غير صالح.' });
    });

    it('falls back to a status message when the error body has no message', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse({}, 500));
      const error = await apiClient.get('/api/pricing').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).status).toBe(500);
      expect((error as ApiError).message).toBe('Request failed (500)');
    });

    it('throws ApiError instead of a JSON parse error on a non-JSON error body', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 502,
        text: async () => '<html>bad gateway</html>',
        json: async () => {
          throw new Error('not json');
        },
      } as unknown as Response);
      const error = await apiClient.get('/api/pricing').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).status).toBe(502);
      expect((error as ApiError).message).toBe('Request failed (502)');
    });

    it('resolves undefined for an empty success body', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(undefined, 204));
      await expect(apiClient.del('/api/auth/session')).resolves.toBeUndefined();
    });
  });
});
