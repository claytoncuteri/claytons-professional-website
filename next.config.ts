import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Static pages can't carry a per-request nonce, so scripts allow 'unsafe-inline' (Next's inline bootstrap).
// Everything else is locked to this site. Tighten to nonces if pages become dynamic.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  // Lets the end-to-end tests run a dev server beside the production build without sharing a folder.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // /projects/rag-core and /projects/mod-guard are the old site's live demo pages (the resume links
  // to them); they are kept as real pages under src/app/projects. Only the bare /projects index,
  // which never existed, goes to the Open source section.
  // /projects/modguard was a typo in the old sitemap; send it to the real page.
  async redirects() {
    return [
      { source: "/projects", destination: "/#open-source", statusCode: 301 },
      { source: "/projects/modguard", destination: "/projects/mod-guard", statusCode: 301 },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
