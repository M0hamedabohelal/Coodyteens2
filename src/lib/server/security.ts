import type { NextRequest } from 'next/server';

const IPV4_OR_IPV6_RE = /^(?:(?:\d{1,3}\.){3}\d{1,3}|[a-fA-F0-9:]+)$/;

/**
 * Validates request Origin, Referer, Sec-Fetch-Site, and Sec-Fetch-Mode against
 * the current request Host (CSRF & sandboxed-iframe isolation mitigation).
 * Rejects cross-origin, null-origin, and suspicious fetch-metadata requests.
 */
export function validateOrigin(request: NextRequest): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site')?.toLowerCase().trim();
  const secFetchMode = request.headers.get('sec-fetch-mode')?.toLowerCase().trim();
  const method = request.method.toUpperCase();
  const isMutating = method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';

  if (secFetchSite) {
    if (isMutating) {
      // Mutating requests from browsers must originate from the exact same origin
      if (secFetchSite !== 'same-origin') {
        return false;
      }
    } else if (secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
      // Reject cross-site and same-site (e.g. sandboxed null-origin iframes) reads
      return false;
    }
  }

  if (secFetchMode) {
    if (secFetchMode === 'no-cors') {
      return false;
    }
    if (isMutating && secFetchMode === 'navigate') {
      return false;
    }
  }

  const host = request.headers.get('host') || request.nextUrl?.host;
  if (!host) {
    return false;
  }

  const origin = request.headers.get('origin');
  if (origin) {
    if (origin === 'null') {
      return false;
    }
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (refererUrl.host !== host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

/**
 * Trust proxy mode — controls how XFF and similar headers are interpreted.
 *
 * Values:
 *   false (default) — Ignore all forwarding headers; use socket/fallback IP.
 *   cloudflare      — Trust cf-connecting-ip only when CF-Ray is present.
 *   nginx           — Trust x-real-ip from reverse proxy.
 *   vercel          — Trust x-forwarded-for rightmost entry with 1 hop.
 *
 * DEPLOYMENT WARNING (webhook rate limiting): with TRUST_PROXY=false the
 * webhook signature-failure rate limit keys on a single fallback IP
 * (127.0.0.1), so 10 failed signatures from anywhere can 429 every
 * legitimate webhook for 15 minutes. Set TRUST_PROXY to match your real
 * deployment (see docs/ops.md "TRUST_PROXY" and docs/ARCHITECTURE.md):
 * behind Cloudflare use `cloudflare`, behind a single Nginx reverse proxy
 * use `nginx`, on Vercel use `vercel`. Never enable a proxy mode unless the
 * named proxy is actually in front of the app — trusting X-Forwarded-For
 * from the open internet lets attackers rotate IPs and dodge rate limits.
 * Only the documented modes above are honoured; anything else falls back
 * to `false`. There is no provider-IP allowlist: the proxy-mode check
 * (CF-Ray presence for Cloudflare, the single trusted hop for Vercel/Nginx)
 * is the allowlist.
 */
type TrustProxy = 'false' | 'cloudflare' | 'nginx' | 'vercel';

function getTrustProxy(): TrustProxy {
  const val = (process.env.TRUST_PROXY || 'false').toLowerCase().trim();
  if (val === 'cloudflare' || val === 'nginx' || val === 'vercel') return val;
  return 'false';
}

function getTrustedHops(): number {
  const val = parseInt(process.env.TRUSTED_PROXY_HOPS || '1', 10);
  return Number.isFinite(val) && val > 0 ? val : 1;
}

/**
 * Extracts client IP safely for rate limiting (P1-A hardened).
 *
 * When TRUST_PROXY=false (default), ignores all forwarding headers and
 * returns request.ip or a constant fallback — preventing XFF rotation attacks.
 */
export function getClientIp(request: NextRequest): string {
  const trustProxy = getTrustProxy();

  // If trust is disabled, only use runtime-provided IP (not from headers)
  if (trustProxy === 'false') {
    const reqWithIp = request as unknown as { ip?: string };
    if (reqWithIp.ip && IPV4_OR_IPV6_RE.test(reqWithIp.ip)) {
      return reqWithIp.ip;
    }
    return '127.0.0.1';
  }

  // 1. Next.js edge/runtime provided IP (if available on the request object)
  const reqWithIp = request as unknown as { ip?: string };
  if (reqWithIp.ip && IPV4_OR_IPV6_RE.test(reqWithIp.ip)) {
    return reqWithIp.ip;
  }

  // 2. Cloudflare: only trust cf-connecting-ip when CF-Ray header is present
  if (trustProxy === 'cloudflare') {
    const cfRay = request.headers.get('cf-ray');
    const cfIp = request.headers.get('cf-connecting-ip');
    if (cfRay && cfIp && IPV4_OR_IPV6_RE.test(cfIp.trim())) {
      return cfIp.trim();
    }
    // No CF-Ray means not behind Cloudflare — fall through to XFF
  }

  // 3. Nginx: trust x-real-ip
  if (trustProxy === 'nginx') {
    const realIp = request.headers.get('x-real-ip');
    if (realIp && IPV4_OR_IPV6_RE.test(realIp.trim())) {
      return realIp.trim();
    }
  }

  // 4. X-Forwarded-For: Take the entry at position (length - hops) from the right
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const hops = getTrustedHops();
    const idx = parts.length - hops;
    if (idx >= 0 && IPV4_OR_IPV6_RE.test(parts[idx])) {
      return parts[idx];
    }
    // Fallback: rightmost entry
    if (parts.length > 0) {
      const closestIp = parts[parts.length - 1];
      if (IPV4_OR_IPV6_RE.test(closestIp)) {
        return closestIp;
      }
    }
  }

  return '127.0.0.1';
}
