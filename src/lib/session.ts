/**
 * Signed session tokens (HMAC-SHA256).
 *
 * The token is the only thing the middleware trusts to decide whether a request
 * may reach /admin, /dashboard, /progress or /settings. It is signed with a
 * server-only secret, so a client that writes its own `codyteens_session` cookie
 * (which is how the previous JSON-in-a-cookie scheme could be forged with a
 * single devtools line) produces a token that fails verification.
 *
 * Uses Web Crypto only, so this file is safe to import from both the Edge
 * middleware runtime and Node route handlers.
 */

const COOKIE_NAME = 'codyteens_session';
export const SESSION_COOKIE = COOKIE_NAME;
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds (students)
/** Admin sessions are deliberately short-lived (defence in depth alongside the admin epoch). */
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours, in seconds

/** How far in the future a token's `iat` may be before it is rejected (clock skew). */
export const SESSION_IAT_SKEW_SECONDS = 60;

const encoder = new TextEncoder();

export interface SessionPayload {
  id: string;
  email: string;
  role: 'student' | 'admin';
  name: string;
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
  /** Unique token identifier (JWT ID style). */
  jti?: string;
  /** Issued-at timestamp, unix seconds. */
  iat?: number;
  /** Server-side session version for instant revocation (e.g. password change). */
  sessionVersion?: number;
  /**
   * Admin credential epoch: a hash of the current admin credential
   * (ADMIN_PASSWORD_HASH or ADMIN_PASSWORD). Admin tokens issued under a
   * previous credential are rejected once the credential changes.
   */
  adminEpoch?: string;
  /** Expiry, unix seconds. */
  exp: number;
}

export interface PublicUser {
  id: string;
  email: string;
  role: 'student' | 'admin';
  name: string;
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
  avatar: string;
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
}

/**
 * The signing secret. Must be set in the environment; there is deliberately no
 * fallback — an unset secret makes every session invalid (fail closed) rather
 * than silently signing with a value that lives in the repo.
 */
export function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return secret;
}

/** Emails allowed to obtain an admin session. Server-side only. Requires ADMIN_EMAILS to be explicitly set. */
export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS;
  if (!raw || !raw.trim()) return [];
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Admin credential epoch, derived from a SHA-256 hash of the current admin
 * credential (ADMIN_PASSWORD_HASH preferred, ADMIN_PASSWORD otherwise).
 * Changing the admin credential changes the epoch, which invalidates every
 * admin token issued under the old credential. Uses Web Crypto only, so it
 * stays safe to call from the Edge/Node proxy. When no password is
 * configured, the admin-email list is the epoch source instead, so rotating
 * the email list still invalidates old admin tokens; returns null only when
 * no admin identity is configured at all.
 */
export async function getAdminEpoch(): Promise<string | null> {
  const credential =
    process.env.ADMIN_PASSWORD_HASH?.trim() ||
    process.env.ADMIN_PASSWORD ||
    process.env.ADMIN_EMAILS?.trim();
  if (!credential) return null;
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`admin-epoch:${credential}`));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Validates and normalizes redirect destinations (preventing Open Redirect attacks).
 * Strictly requires paths starting with a single '/' and rejects protocol-relative ('//', '/\'),
 * control characters, and foreign origins.
 */
export function getSafeRedirectPath(
  raw: string | null | undefined,
  fallback = '/dashboard',
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  if (/[\r\n\t]/.test(trimmed)) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return fallback;
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return fallback;
  }
}

function bytesToB64url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function importKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function signSession(payload: SessionPayload, secret: string): Promise<string> {
  const normalizedPayload: SessionPayload = {
    ...payload,
    jti: payload.jti || globalThis.crypto.randomUUID(),
    iat: typeof payload.iat === 'number' ? payload.iat : Math.floor(Date.now() / 1000),
  };
  // Admin tokens must carry the current admin-credential epoch, otherwise
  // resolveAuthenticatedSession/requireAdmin reject them as stale. Stamp it
  // here so every admin token minted through this function is valid until
  // the admin credential changes (callers may still pass an explicit epoch).
  if (normalizedPayload.role === 'admin' && !normalizedPayload.adminEpoch) {
    const epoch = await getAdminEpoch();
    if (epoch) normalizedPayload.adminEpoch = epoch;
  }
  const body = bytesToB64url(encoder.encode(JSON.stringify(normalizedPayload)));
  const key = await importKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(body));
  return `${body}.${bytesToB64url(new Uint8Array(signature))}`;
}

/** Returns the payload only when the signature, claims, and expiry are all valid. */
export async function verifySession(
  token: string | undefined | null,
  secret: string,
): Promise<SessionPayload | null> {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [body, signature] = parts;

  try {
    const key = await importKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      b64urlToBytes(signature),
      encoder.encode(body),
    );
    if (!valid) return null;

    const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(body))) as SessionPayload;
    if (!payload || (payload.role !== 'student' && payload.role !== 'admin')) return null;
    if (typeof payload.jti !== 'string' || !payload.jti.trim()) return null;
    if (typeof payload.iat !== 'number' || !Number.isFinite(payload.iat)) return null;
    if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) return null;
    // Reject tokens issued in the future (beyond clock-skew tolerance) and
    // tokens whose expiry is not after their issue time.
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (payload.iat > nowSeconds + SESSION_IAT_SKEW_SECONDS) return null;
    if (payload.exp <= payload.iat) return null;

    return payload;
  } catch {
    return null;
  }
}

export function toPublicUser(payload: SessionPayload): PublicUser {
  return {
    id: payload.id,
    email: payload.email,
    role: payload.role,
    name: payload.name,
    gradeId: payload.gradeId,
    studentPhone: payload.studentPhone,
    parentPhone: payload.parentPhone,
    avatar: '',
    subscriptionType: payload.subscriptionType || 'none',
    subscribedUnitIds: payload.subscribedUnitIds || [],
  };
}
