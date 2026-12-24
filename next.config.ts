import type { NextConfig } from "next";

// No third-party scripts, fonts, or images are loaded (fonts are
// self-hosted via next/font, the HTML-artifact preview in
// MessageContent.tsx uses an empty-sandbox srcDoc iframe, not a src= URL) —
// confirmed by grepping src/ for <script>, external font/CDN hosts, and
// client-side fetch() calls to non-relative URLs before writing this.
// 'unsafe-inline' on script/style is still needed for Next.js's own
// hydration bootstrap script and Tailwind's inlined critical CSS; nothing
// here does the nonce plumbing a stricter policy would need.
// React's dev-mode debugging tools call eval() for stack reconstruction —
// never in a production build (React's own runtime guarantees that), so
// 'unsafe-eval' is scoped to dev only rather than weakening the real policy.
const scriptSrc = `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV !== "production" ? " 'unsafe-eval'" : ""}`;

const csp = [
  "default-src 'self'",
  scriptSrc,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "Content-Security-Policy", value: csp },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Self-contained server bundle, needed for the Docker image — but
  // Vercel's own build pipeline expects the normal `.next` output layout
  // and breaks on this (missing trace files), so it's only turned on
  // inside the Dockerfile, which sets DOCKER_BUILD=1 before `next build`.
  ...(process.env.DOCKER_BUILD ? { output: "standalone" as const } : {}),
  turbopack: {
    root: __dirname,
  },
  async rewrites() {
    return [{ source: "/cs-login", destination: "/cs-login.html" }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
