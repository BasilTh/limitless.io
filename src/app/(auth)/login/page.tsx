"use client";

/**
 * Login Page
 *
 * Client Component — required for useActionState (React 19 form state hook).
 *
 * Pattern: React 19 useActionState + Server Action (loginAction).
 * The form submits via the Server Action; no client-side fetch needed.
 *
 * Security:
 *   - Error messages are generic (see actions.ts — never reveals email existence).
 *   - Password field never echoes value back to DOM.
 *   - autocomplete="current-password" enables browser password managers.
 */

import { useActionState } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CyberTerminal } from "@/components/ui/CyberTerminal";
import { GlowButton } from "@/components/ui/GlowButton";
import { loginAction, oauthGoogleAction, INITIAL_STATE } from "../actions";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_STATE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-1">
        <h1
          className="glitch text-2xl font-mono tracking-[0.3em] text-[var(--color-nc-neon-cyan)] text-glow-cyan uppercase"
          data-text="SYSTEM LOGIN"
        >
          SYSTEM LOGIN
        </h1>
        <p className="text-xs text-[var(--color-nc-text-muted)] tracking-widest uppercase">
          Authenticate to access your operations dashboard
        </p>
      </div>

      {/* Terminal panel */}
      <CyberTerminal title="AUTH" variant="cyan">
        <form action={formAction} className="space-y-5" noValidate>
          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-xs text-[var(--color-nc-text-muted)] tracking-[0.15em] uppercase"
            >
              Operator ID (Email)
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="operator@domain.net"
              disabled={isPending}
              className={[
                "w-full px-3 py-2.5 bg-[var(--color-nc-bg-primary)] rounded-sm",
                "border border-[var(--nc-border-dim)] text-[var(--color-nc-text-primary)]",
                "font-mono text-sm placeholder:text-[var(--color-nc-text-muted)]",
                "focus:outline-none focus:border-[var(--color-nc-neon-cyan)]",
                "focus:shadow-[0_0_8px_rgba(0,240,255,0.2)]",
                "transition-all duration-200",
                "disabled:opacity-50",
              ].join(" ")}
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-xs text-[var(--color-nc-text-muted)] tracking-[0.15em] uppercase"
            >
              Access Key (Password)
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              maxLength={72}
              placeholder="••••••••"
              disabled={isPending}
              className={[
                "w-full px-3 py-2.5 bg-[var(--color-nc-bg-primary)] rounded-sm",
                "border border-[var(--nc-border-dim)] text-[var(--color-nc-text-primary)]",
                "font-mono text-sm placeholder:text-[var(--color-nc-text-muted)]",
                "focus:outline-none focus:border-[var(--color-nc-neon-cyan)]",
                "focus:shadow-[0_0_8px_rgba(0,240,255,0.2)]",
                "transition-all duration-200",
                "disabled:opacity-50",
              ].join(" ")}
            />
          </div>

          {/* Error message */}
          {state.error && (
            <p
              role="alert"
              className="text-xs text-[var(--color-nc-neon-red)] tracking-wide cyber-neon-border-red rounded-sm px-3 py-2"
            >
              ⚠ {state.error}
            </p>
          )}

          {/* Submit */}
          <GlowButton
            type="submit"
            variant="cyan"
            size="md"
            loading={isPending}
            fullWidth
          >
            {isPending ? "Authenticating..." : "Access System"}
          </GlowButton>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-[var(--nc-border-dim)]" />
          <span className="text-[10px] text-[var(--color-nc-text-muted)] tracking-widest uppercase">
            or
          </span>
          <div className="flex-1 h-px bg-[var(--nc-border-dim)]" />
        </div>

        {/* OAuth — wrapped in a form for progressive enhancement */}
        <form action={oauthGoogleAction}>
          <GlowButton
            type="submit"
            variant="magenta"
            size="md"
            fullWidth
            disabled={isPending}
          >
            Continue with Google
          </GlowButton>
        </form>
      </CyberTerminal>

      {/* Footer link */}
      <p className="text-center text-xs text-[var(--color-nc-text-muted)]">
        No account?{" "}
        <Link
          href="/signup"
          className="text-[var(--color-nc-neon-cyan)] hover:text-glow-cyan transition-all duration-200 underline-offset-4 hover:underline"
        >
          Register new operator
        </Link>
      </p>
    </div>
  );
}
