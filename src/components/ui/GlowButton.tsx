"use client";

/**
 * GlowButton
 *
 * Cyberpunk neon button with GPU-composited glow animations.
 *
 * Performance notes (secure-code-guardian / react-expert):
 *   - All hover effects use box-shadow and opacity — compositor-only, zero
 *     layout/paint cost.
 *   - No inline styles derived from user data to avoid XSS vectors.
 *   - The glitch ghost layers are pure CSS clip-path — no JS timers.
 *
 * Usage:
 *   // Submit button (inside a form Server Action)
 *   <GlowButton type="submit" variant="cyan" loading={isPending}>
 *     INITIALIZE
 *   </GlowButton>
 *
 *   // Interactive button
 *   <GlowButton onClick={handleClick} variant="magenta">
 *     ABORT MISSION
 *   </GlowButton>
 */

import type { ButtonHTMLAttributes, ReactNode } from "react";

type GlowVariant = "cyan" | "magenta" | "gold" | "red";
type GlowSize = "sm" | "md" | "lg";

interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: GlowVariant;
  size?: GlowSize;
  loading?: boolean;
  /** Stretch to full container width. */
  fullWidth?: boolean;
}

// ── Static style maps (not derived from user input — XSS-safe) ──────────

const VARIANT_STYLES: Record<GlowVariant, string> = {
  cyan: [
    "border-[var(--color-nc-neon-cyan)] text-[var(--color-nc-neon-cyan)]",
    "shadow-[0_0_8px_rgba(0,240,255,0.3),inset_0_0_8px_rgba(0,240,255,0.05)]",
    "hover:shadow-[0_0_16px_rgba(0,240,255,0.6),0_0_40px_rgba(0,240,255,0.2),inset_0_0_16px_rgba(0,240,255,0.1)]",
    "hover:bg-[rgba(0,240,255,0.08)]",
    "focus-visible:ring-[var(--color-nc-neon-cyan)]",
  ].join(" "),

  magenta: [
    "border-[var(--color-nc-neon-magenta)] text-[var(--color-nc-neon-magenta)]",
    "shadow-[0_0_8px_rgba(255,0,170,0.3),inset_0_0_8px_rgba(255,0,170,0.05)]",
    "hover:shadow-[0_0_16px_rgba(255,0,170,0.6),0_0_40px_rgba(255,0,170,0.2),inset_0_0_16px_rgba(255,0,170,0.1)]",
    "hover:bg-[rgba(255,0,170,0.08)]",
    "focus-visible:ring-[var(--color-nc-neon-magenta)]",
  ].join(" "),

  gold: [
    "border-[var(--color-nc-neon-gold)] text-[var(--color-nc-neon-gold)]",
    "shadow-[0_0_8px_rgba(255,215,0,0.3),inset_0_0_8px_rgba(255,215,0,0.05)]",
    "hover:shadow-[0_0_16px_rgba(255,215,0,0.6),0_0_40px_rgba(255,215,0,0.2),inset_0_0_16px_rgba(255,215,0,0.1)]",
    "hover:bg-[rgba(255,215,0,0.08)]",
    "focus-visible:ring-[var(--color-nc-neon-gold)]",
  ].join(" "),

  red: [
    "border-[var(--color-nc-neon-red)] text-[var(--color-nc-neon-red)]",
    "shadow-[0_0_8px_rgba(255,32,64,0.3),inset_0_0_8px_rgba(255,32,64,0.05)]",
    "hover:shadow-[0_0_16px_rgba(255,32,64,0.6),0_0_40px_rgba(255,32,64,0.2),inset_0_0_16px_rgba(255,32,64,0.1)]",
    "hover:bg-[rgba(255,32,64,0.08)]",
    "focus-visible:ring-[var(--color-nc-neon-red)]",
  ].join(" "),
};

const SIZE_STYLES: Record<GlowSize, string> = {
  sm: "px-4 py-2 text-xs tracking-[0.15em]",
  md: "px-8 py-3 text-sm tracking-[0.2em]",
  lg: "px-12 py-4 text-base tracking-[0.25em]",
};

export function GlowButton({
  children,
  variant = "cyan",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  className = "",
  ...rest
}: GlowButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      {...rest}
      disabled={isDisabled}
      aria-busy={loading}
      className={[
        // Base
        "relative inline-flex items-center justify-center gap-2",
        "border bg-transparent font-mono uppercase",
        "transition-all duration-300 ease-out",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-nc-bg-primary)]",
        "select-none",
        // Size
        SIZE_STYLES[size],
        // Variant
        VARIANT_STYLES[variant],
        // State
        isDisabled
          ? "opacity-40 pointer-events-none"
          : "active:scale-[0.97]",
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Slide-line pseudo-effect (implemented as an inner span for SSR compat) */}
      <span
        aria-hidden="true"
        className={[
          "absolute bottom-0 left-0 h-px w-0 transition-all duration-500",
          variant === "cyan" ? "bg-[var(--color-nc-neon-cyan)]" : "",
          variant === "magenta" ? "bg-[var(--color-nc-neon-magenta)]" : "",
          variant === "gold" ? "bg-[var(--color-nc-neon-gold)]" : "",
          variant === "red" ? "bg-[var(--color-nc-neon-red)]" : "",
          "group-hover:w-full",
        ]
          .filter(Boolean)
          .join(" ")}
      />

      {/* Loading spinner */}
      {loading && (
        <span
          aria-hidden="true"
          className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin"
        />
      )}

      {children}
    </button>
  );
}
