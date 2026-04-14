/**
 * CyberTerminal
 *
 * Presentational panel that renders content inside a cyberpunk terminal frame.
 * Pure CSS — no JS animations, all transitions on compositor-thread properties
 * (opacity, transform, box-shadow) only.
 *
 * Usage:
 *   <CyberTerminal title="SYS::AUTH" variant="cyan">
 *     <p>Your content here</p>
 *   </CyberTerminal>
 *
 * No "use client" — works in Server and Client components.
 */

import type { ReactNode } from "react";

type TerminalVariant = "cyan" | "magenta" | "red";

interface CyberTerminalProps {
  /** Content rendered inside the terminal body. */
  children: ReactNode;
  /** Header label. Displayed in the top bar as SYS::{title}. */
  title?: string;
  /** Colour accent — drives border and header glow. Default "cyan". */
  variant?: TerminalVariant;
  /** Extra Tailwind classes on the outer wrapper. */
  className?: string;
  /** Include CRT scanline overlay. Default true. */
  scanlines?: boolean;
}

const BORDER_CLASS: Record<TerminalVariant, string> = {
  cyan: "cyber-neon-border",
  magenta: "cyber-neon-border-magenta",
  red: "cyber-neon-border-red",
};

const HEADER_COLOR: Record<TerminalVariant, string> = {
  cyan: "text-[var(--color-nc-neon-cyan)] text-glow-cyan",
  magenta: "text-[var(--color-nc-neon-magenta)] text-glow-magenta",
  red: "text-[var(--color-nc-neon-red)]",
};

const DOT_COLOR: Record<TerminalVariant, string> = {
  cyan: "bg-[var(--color-nc-neon-cyan)]",
  magenta: "bg-[var(--color-nc-neon-magenta)]",
  red: "bg-[var(--color-nc-neon-red)]",
};

export function CyberTerminal({
  children,
  title,
  variant = "cyan",
  className = "",
  scanlines = true,
}: CyberTerminalProps) {
  const borderClass = BORDER_CLASS[variant];
  const headerColor = HEADER_COLOR[variant];
  const dotColor = DOT_COLOR[variant];

  return (
    <div
      className={[
        "bg-[var(--color-nc-bg-elevated)] rounded-sm cyber-corners",
        borderClass,
        scanlines ? "scanlines" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ── Terminal header bar ── */}
      {title && (
        <div className="flex items-center gap-2 px-4 py-2 border-b border-[var(--nc-border-dim)] select-none">
          {/* Status dot */}
          <span
            className={[
              "w-1.5 h-1.5 rounded-full animate-pulse",
              dotColor,
            ].join(" ")}
            aria-hidden="true"
          />
          {/* Title */}
          <span className={["text-xs tracking-[0.2em] font-mono uppercase", headerColor].join(" ")}>
            SYS::{title}
          </span>
          {/* Decorative right-side ruler */}
          <span className="ml-auto text-[10px] text-[var(--color-nc-text-muted)] tracking-widest">
            ▸▸▸
          </span>
        </div>
      )}

      {/* ── Content area ── */}
      <div className="p-6">{children}</div>
    </div>
  );
}
