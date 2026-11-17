import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';

// Content Security Policy: everything is served from this origin (fonts are
// self-hosted by next/font, images come from /media and /public).
// 'unsafe-inline' for scripts is required by Next.js streaming and the
// pre-paint theme script; inline event handlers and remote scripts stay blocked.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isProd ? '' : ' ws: wss:'}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  // browsers ignore HSTS over plain http, so it is safe to send always in production
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000' }] : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  compress: true,
  experimental: {
    // image uploads from the admin; the action itself rejects files over 10MB
    serverActions: {
      bodySizeLimit: '12mb',
      // admin forms are only accepted from these hosts (matters behind a reverse proxy)
      allowedOrigins: ['genta.click', 'www.genta.click', 'localhost:3000'],
    },
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        // admin must never be indexed or stored by shared caches
        source: '/vaodaylamgi/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ];
  },
};

export default nextConfig;
