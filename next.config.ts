import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), gyroscope=(), accelerometer=()" },
];

/** `npm run cf:build` sets this. */
const onCloudflare = process.env.SITE_HOST === "cloudflare";

const nextConfig: NextConfig = {
  env: {
    HOST_NAME: onCloudflare ? "Cloudflare" : "Vercel",
    MADE_ONCE: onCloudflare && !process.env.DATABASE_URL?.trim() ? "yes" : "no",
  },
  poweredByHeader: false,
  // The full Content Security Policy of pages is written per request in proxy.ts.
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    { source: "/api/:path*", headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'" }, { key: "Cache-Control", value: "no-store" }] },
    { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    // The address itself is the key to the booking, so it is not passed on.
    { source: "/book/manage/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }, { key: "Referrer-Policy", value: "no-referrer" }] },
  ],
};

export default nextConfig;
