"use client";

/**
 * Signup Page
 *
 * Client Component — required for useActionState.
 *
 * Flow:
 *   1. User fills email + password.
 *   2. signupAction creates the Supabase user and sends a confirmation email.
 *   3. On success, the "check your email" message replaces the form.
 *
 * Security:
 *   - Both success and "already registered" paths show identical message
 *     (prevents user-enumeration via sign-up).
 *   - Password strength hint is informational only — server enforces 8-char min.
 *   - autocomplete="new-password" signals to browser password managers.
 */

import { useActionState } from "react";
import Link from "next/link";
import { CyberTerminal } from "@/components/ui/CyberTerminal";
import { GlowButton } from "@/components/ui/GlowButton";
import { signupAction, oauthGoogleAction, INITIAL_STATE } from "../actions";

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(signupAction, INITIAL_STATE);

  // ── Post-submission confirmation screen ──────────────────────────────
  if (state.message) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-mono tracking-[0.3em] text-[var(--color-nc-neon-cyan)] text-glow-cyan uppercase">
            TRANSMISSION SENT
          </h1>
        </div>

        <CyberTerminal title="MAIL" variant="cyan">
          <div className="text-center space-y-4">
            <p className="text-4xl" aria-hidden="true">
              ✉
            </p>
            <p className="text-sm text-[var(--color-nc-text-primary)] leading-relaxed">
              {state.message}
            </p>
            <p className="text-xs text-[var(--color-nc-text-muted)]">
              Click the link in your email to activate your operator account and
              begin the intake protocol.
            </p>
          </div>
        </CyberTerminal>

        <p className="text-center text-xs text-[var(--color-nc-text-muted)]">
          Already activated?{" "}
          <Link
            href="/login"
            className="text-[var(--color-nc-neon-cyan)] hover:text-glow-cyan transition-all duration-200 underline-offset-4 hover:underline"
          >
            System login
          </Link>
        </p>
      </div>
    );
  }

  // ── Registration form ────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-1">
        <h1
          className="glitch text-2xl font-mono tracking-[0.3em] text-[var(--color-nc-neon-magenta)] text-glow-magenta uppercase"
          data-text="NEW OPERATOR"
        >
          NEW OPERATOR
        </h1>
        <p className="text-xs text-[var(--color-nc-text-muted)] tracking-widest uppercase">
          Register to begin your limitless journey
        </p>
      </div>

      <CyberTerminal title="REGISTER" variant="magenta">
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
                "focus:outline-none focus:border-[var(--color-nc-neon-magenta)]",
                "focus:shadow-[0_0_8px_rgba(255,0,170,0.2)]",
                "transition-all duration-200",
                "disabled:opacity-50",
              ].join(" ")}
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="flex items-baseline justify-between text-xs text-[var(--color-nc-text-muted)] tracking-[0.15em] uppercase"
            >
              <span>Access Key (Password)</span>
              <span className="text-[10px] normal-case tracking-normal">min 8 chars</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              placeholder="••••••••"
              disabled={isPending}
              className={[
                "w-full px-3 py-2.5 bg-[var(--color-nc-bg-primary)] rounded-sm",
                "border border-[var(--nc-border-dim)] text-[var(--color-nc-text-primary)]",
                "font-mono text-sm placeholder:text-[var(--color-nc-text-muted)]",
                "focus:outline-none focus:border-[var(--color-nc-neon-magenta)]",
                "focus:shadow-[0_0_8px_rgba(255,0,170,0.2)]",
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
            variant="magenta"
            size="md"
            loading={isPending}
            fullWidth
          >
            {isPending ? "Initializing..." : "Create Operator Account"}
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

        {/* OAuth */}
        <form action={oauthGoogleAction}>
          <GlowButton
            type="submit"
            variant="cyan"
            size="md"
            fullWidth
            disabled={isPending}
          >
            Continue with Google
          </GlowButton>
        </form>
      </CyberTerminal>

      {/* Footer */}
      <p className="text-center text-xs text-[var(--color-nc-text-muted)]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-[var(--color-nc-neon-magenta)] hover:text-glow-magenta transition-all duration-200 underline-offset-4 hover:underline"
        >
          System login
        </Link>
      </p>
    </div>
  );
}
