/**
 * Auth Layout — (auth) route group
 *
 * Wraps /login and /signup. Provides a full-viewport centered shell with
 * the CYBERCORE void background and a subtle grid overlay.
 *
 * Server Component — no interactivity needed at this level.
 */

import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[var(--color-nc-bg-primary)]">
      {/* Perspective grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,240,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,240,255,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Radial void vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, var(--color-nc-bg-primary) 100%)",
        }}
      />

      {/* Page content */}
      <div className="relative z-10 w-full max-w-md px-4">{children}</div>
    </div>
  );
}
