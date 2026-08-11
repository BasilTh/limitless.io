import type { NextConfig } from "next";
import path from "path";

/**
 * Security headers applied to every response (secure-code-guardian).
 *
 * CSP is intentionally permissive for now — tightened per-route once the
 * full app surface area is known (Spline CDN, Google Fonts, Supabase realtime).
 * See: https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
 */
const securityHeaders = [
  // Prevent embedding in iframes (clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  // Block MIME-type sniffing
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Referrer policy — don't leak paths to third parties
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Disable browser features not needed by this app
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // Content Security Policy
  {
    key: "Content-Security-Policy",
    value: [
      // Default: only self
      "default-src 'self'",
      // Scripts: self + Next.js inline scripts + Google (for OAuth redirect)
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com",
      // Styles: self + Google Fonts + inline (Tailwind)
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      // Fonts: self + Google Fonts CDN
      "font-src 'self' https://fonts.gstatic.com",
      // Images: self + data URIs (avatar SVGs) + Supabase storage
      "img-src 'self' data: https://*.supabase.co",
      // Connections: self + Supabase API/realtime + Google OAuth
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://accounts.google.com",
      // Frames: Google OAuth popup
      "frame-src https://accounts.google.com",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  reactCompiler: true,

  // Spline packages are ESM-only; must be transpiled for webpack compatibility.
  transpilePackages: ["@splinetool/react-spline", "@splinetool/runtime"],

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },

  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@splinetool/react-spline": path.resolve(
        "./node_modules/@splinetool/react-spline/dist/react-spline.js",
      ),
    };
    return config;
  },
};

export default nextConfig;
