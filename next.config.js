/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',

  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',           value: 'DENY' },
          { key: 'X-Content-Type-Options',    value: 'nosniff' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",                        // Next.js hydration requires unsafe-inline
              "style-src 'self' 'unsafe-inline'",                         // Next.js CSS requires unsafe-inline
              "font-src 'self'",
              "img-src 'self' data:",
              "connect-src 'self' https://a.klaviyo.com",                 // Klaviyo API
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",                                         // Block Flash/Java plugins
              "upgrade-insecure-requests",                                 // Force HTTPS
            ].join('; '),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
