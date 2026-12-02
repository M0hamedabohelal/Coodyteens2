import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

function buildCsp(options: {
  allowRunner: boolean;
  allowSameOriginFrame?: boolean;
  sandbox?: boolean;
}): string {
  const scriptSrc = options.allowRunner
    ? "script-src 'self' 'unsafe-eval' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net/pyodide/v0.26.4/"
    : `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`;

  const workerSrc = options.allowRunner ? "worker-src 'self' blob:" : "worker-src 'self'";
  const frameAncestors = options.allowSameOriginFrame
    ? "frame-ancestors 'self'"
    : "frame-ancestors 'none'";
  // Runner pages only ever fetch Pyodide from jsDelivr; no open https:.
  const connectSrc = options.allowRunner
    ? 'connect-src \'self\' https://cdn.jsdelivr.net'
    : "connect-src 'self' https: blob: data:";

  return [
    'default-src \'self\'',
    scriptSrc,
    workerSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    connectSrc,
    "media-src 'self' blob: https:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    frameAncestors,
    // The runner page itself runs sandboxed (scripts only, opaque origin).
    ...(options.sandbox ? ['sandbox allow-scripts'] : []),
  ].join('; ');
}

const STRICT_CSP = buildCsp({ allowRunner: false });
const RUNNER_CSP = buildCsp({ allowRunner: true });
const SANDBOX_IFRAME_CSP = buildCsp({ allowRunner: true, allowSameOriginFrame: true, sandbox: true });

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingExcludes: {
    '/*': [
      './data/**/*',
      './.data/**/*',
      './e2e/**/*',
      './playwright-report/**/*',
      './test-results/**/*',
    ],
  },
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
    // Session avatars are served from Dicebear (see authHandlers.ts); without
    // this, next/image throws "hostname is not configured" on Settings.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        pathname: '/7.x/avataaars/svg',
      },
    ],
  },
  compiler: {
    // Keep console.error in production so logger.error stays visible;
    // log/info/warn are still dev-only inside the logger itself.
    removeConsole:
      process.env.NODE_ENV === 'production' ? { exclude: ['error'] } : false,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'Content-Security-Policy', value: STRICT_CSP },
        ],
      },
      // Lab & sandbox routes get Pyodide / JS runner CSP without relaxing the rest of the site.
      {
        source: '/playground',
        headers: [{ key: 'Content-Security-Policy', value: RUNNER_CSP }],
      },
      {
        source: '/playground/:path*',
        headers: [{ key: 'Content-Security-Policy', value: RUNNER_CSP }],
      },
      {
        source: '/programming',
        headers: [{ key: 'Content-Security-Policy', value: RUNNER_CSP }],
      },
      {
        source: '/programming/:path*',
        headers: [{ key: 'Content-Security-Policy', value: RUNNER_CSP }],
      },
      {
        source: '/sandbox/runner.html',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: SANDBOX_IFRAME_CSP },
          { key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/:all*(svg|jpg|png|webp|avif|ico)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
