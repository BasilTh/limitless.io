/**
 * OAuth / Magic-Link Callback Route Handler
 *
 * Supabase redirects here after:
 *   - Email confirmation (sign-up flow)
 *   - OAuth provider (Google) sign-in
 *   - Magic link sign-in (if enabled in the future)
 *
 * Flow:
 *   1. Extract `code` from the URL (PKCE exchange) or `error` if auth failed.
 *   2. Exchange the code for a session via exchangeCodeForSession().
 *   3. Redirect to the `next` param (default "/") — middleware will then
 *      route based on the user's JourneyStage.
 *
 * Security:
 *   - `next` param is sanitised — only relative paths are accepted to prevent
 *     open-redirect attacks.
 *   - The code is single-use; Supabase invalidates it after exchange.
 *   - Errors redirect to /login with a generic query param, not a raw message.
 */

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Only allow relative paths (no protocol, no host) to prevent open redirect. */
function sanitiseNext(raw: string | null): string {
  if (!raw) return "/";
  // Strip anything that looks like an absolute URL or protocol-relative URL.
  if (/^https?:\/\//i.test(raw) || raw.startsWith("//")) return "/";
  // Must start with /
  return raw.startsWith("/") ? raw : "/";
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const next = sanitiseNext(searchParams.get("next"));

  // ── Provider-side error ────────────────────────────────────────────────
  if (error) {
    return NextResponse.redirect(`${origin}/login?error=oauth_cancelled`);
  }

  // ── No code — malformed request ────────────────────────────────────────
  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=invalid_callback`);
  }

  // ── PKCE code exchange ─────────────────────────────────────────────────
  const supabase = await createClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    // Code expired or already used — send back to login.
    return NextResponse.redirect(`${origin}/login?error=session_expired`);
  }

  // ── Success — redirect into the app ───────────────────────────────────
  return NextResponse.redirect(`${origin}${next}`);
}
