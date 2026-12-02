/**
 * Central client-side API client.
 *
 * Every browser-side call to the backend goes through here so the app has
 * exactly one place that knows:
 * - where the API lives (`NEXT_PUBLIC_API_URL`, empty = same-origin
 *   Next.js routes under `/api/...`, so the app keeps working before the
 *   Express cutover),
 * - that cookies are always sent (`credentials: 'include'`),
 * - that plain-object bodies are sent as JSON.
 *
 * Two layers:
 * - `apiFetch(path, init)` — a drop-in `fetch` replacement that returns the
 *   raw `Response`, so callers that inspect `res.ok` / `res.status` /
 *   `res.json()` keep working unchanged.
 * - `apiClient.get/post/put/patch/del(path, ...)` — JSON helpers that parse
 *   the body safely and throw a typed `ApiError` (with `status` and the
 *   server's message) on non-OK responses.
 *
 * Server-side code must NOT use this module: gateway calls and route
 * handlers live in `src/lib/server` and use their own fetch wiring.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

/** Base URL of the external API, without a trailing slash. '' = same-origin. */
export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
}

/**
 * Resolve a client API path against the configured base URL. Absolute
 * http(s) URLs pass through untouched; without a base URL the path is
 * returned as-is so same-origin `/api/...` calls keep working.
 */
export function resolveApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = getApiBaseUrl();
  if (!base) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value) as unknown;
  return proto === Object.prototype || proto === null;
}

/**
 * `RequestInit` plus plain-object/array bodies, which `apiFetch` serializes
 * as JSON. `fetch`'s own `BodyInit` type has no room for objects, so callers
 * would otherwise need a `JSON.stringify` + header at every call site.
 */
export type ApiRequestBody = BodyInit | Record<string, unknown> | unknown[] | null;

export type ApiFetchInit = Omit<RequestInit, 'body'> & {
  body?: ApiRequestBody;
};

/**
 * Fetch wrapper for client API calls. Always sends `credentials: 'include'`
 * (cookies must travel even once the API lives on another origin) and
 * serializes plain-object bodies as JSON with the matching content type.
 * All other `RequestInit` options (`method`, `cache`, `signal`, ...) pass
 * through untouched.
 */
export async function apiFetch(path: string, init: ApiFetchInit = {}): Promise<Response> {
  const { headers, body, ...rest } = init;
  const mergedHeaders = new Headers(headers ?? undefined);
  let requestBody: BodyInit | null | undefined;
  if (isPlainObject(body) || Array.isArray(body)) {
    if (!mergedHeaders.has('Content-Type')) {
      mergedHeaders.set('Content-Type', 'application/json');
    }
    requestBody = JSON.stringify(body);
  } else {
    requestBody = body;
  }
  return fetch(resolveApiUrl(path), {
    ...rest,
    credentials: 'include',
    headers: mergedHeaders,
    body: requestBody,
  });
}

function extractErrorMessage(body: unknown, status: number): string {
  if (typeof body === 'object' && body !== null) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === 'string' && message) return message;
  }
  return `Request failed (${status})`;
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

async function requestJson<T>(path: string, init: ApiFetchInit): Promise<T> {
  const res = await apiFetch(path, init);
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new ApiError(res.status, extractErrorMessage(data, res.status), data);
  }
  return data as T;
}

type ClientInit = Omit<ApiFetchInit, 'body' | 'method'>;

export const apiClient = {
  get<T>(path: string, init: ClientInit = {}): Promise<T> {
    return requestJson<T>(path, { ...init, method: 'GET' });
  },

  post<T>(path: string, body?: unknown, init: ClientInit = {}): Promise<T> {
    return requestJson<T>(path, { ...init, method: 'POST', body: body as ApiRequestBody });
  },

  put<T>(path: string, body?: unknown, init: ClientInit = {}): Promise<T> {
    return requestJson<T>(path, { ...init, method: 'PUT', body: body as ApiRequestBody });
  },

  patch<T>(path: string, body?: unknown, init: ClientInit = {}): Promise<T> {
    return requestJson<T>(path, { ...init, method: 'PATCH', body: body as ApiRequestBody });
  },

  del<T>(path: string, init: ClientInit = {}): Promise<T> {
    return requestJson<T>(path, { ...init, method: 'DELETE' });
  },
};
