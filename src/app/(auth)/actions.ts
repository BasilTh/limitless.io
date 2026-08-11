"use server";

/**
 * Auth Server Actions — Limitless.io v2.0
 *
 * Security considerations (secure-code-guardian):
 *   - Error messages are intentionally generic — never reveal whether an
 *     email address exists in the system (prevents user-enumeration attacks).
 *   - Email and password are validated server-side before any Supabase call.
 *   - Redirects happen server-side after successful auth so the token is
 *     never exposed in client state.
 *   - `revalidatePath("/")` forces the Next.js cache to re-evaluate the
 *     root layout after sign-in so the session is immediately reflected.
 */

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// ── Input validation helpers ────────────────────────────────────────────
// No Zod dependency — lightweight manual validators match the constraints.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase();
  if (!EMAIL_RE.test(trimmed) || trimmed.length > 254) return null;
  return trimmed;
}

function validatePassword(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  // 8–72 chars; 72 is bcrypt's effective max (Supabase uses bcrypt).
  if (raw.length < 8 || raw.length > 72) return null;
  return raw;
}

// ── Action return shape ─────────────────────────────────────────────────

export interface AuthActionState {
  error: string | null;
  message: string | null;
}

const INITIAL_STATE: AuthActionState = { error: null, message: null };

// ── Login ───────────────────────────────────────────────────────────────

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = validateEmail(formData.get("email"));
  const password = validatePassword(formData.get("password"));

  if (!email || !password) {
    // Generic — do not reveal which field failed.
    return { error: "Invalid email or password.", message: null };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Never forward Supabase's raw error (can contain "Email not confirmed", etc.)
    return { error: "Invalid email or password.", message: null };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

// ── Sign-up ─────────────────────────────────────────────────────────────

export async function signupAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = validateEmail(formData.get("email"));
  const password = validatePassword(formData.get("password"));

  if (!email || !password) {
    return {
      error: "Please enter a valid email and a password of 8–72 characters.",
      message: null,
    };
  }

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    // Always show the same message — prevents user-enumeration via sign-up.
    return {
      error: null,
      message: "Check your email for a confirmation link to activate your account.",
    };
  }

  // Same message on success — whether the email was new or already registered,
  // Supabase sends a link to that address, so the UX is identical.
  return {
    error: null,
    message: "Check your email for a confirmation link to activate your account.",
  };
}

// ── OAuth (Google) ──────────────────────────────────────────────────────

export async function oauthGoogleAction(): Promise<never> {
  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error || !data.url) {
    // OAuth errors are rare (misconfigured provider); still be generic.
    redirect("/login?error=oauth_failed");
  }

  redirect(data.url);
}

export { INITIAL_STATE };
