/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  Supabase — Middleware Session Refresh
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Helper for Next.js edge middleware (`src/middleware.ts`). Its single job
 *  is to keep the Supabase auth session cookie fresh on every request so
 *  that Server Components — which cannot mutate cookies — see a valid JWT
 *  by the time they run.
 *
 *  The flow:
 *    1. Middleware constructs a mutable `NextResponse.next()` envelope.
 *    2. We bind a Supabase client to the request/response cookie pair.
 *    3. We call `supabase.auth.getUser()` which will refresh the token if
 *       it's near expiry, writing new cookies onto `response`.
 *    4. Middleware returns that same `response` — cookies flow to the
 *       browser and to downstream handlers.
 *
 *  This module does NOT make authorization decisions (e.g., redirect
 *  unauthenticated users). Journey-aware redirects belong in the top-level
 *  `src/middleware.ts` once the auth flow phase lands.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { Database } from "@/lib/game/types";

function readEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `[supabase/middleware] Missing required environment variable: ${name}.`,
    );
  }
  return value;
}

/**
 * Refresh the Supabase session for the current request.
 *
 * Returns the mutated `NextResponse` — callers MUST return this response
 * (or one derived from its cookies) from their middleware function,
 * otherwise refreshed tokens will not reach the browser.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient<Database>(
    readEnv("NEXT_PUBLIC_SUPABASE_URL"),
    readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Mirror cookies onto both the incoming request (so downstream
          // handlers in the same invocation see them) and the outgoing
          // response (so the browser persists the refresh).
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options as CookieOptions);
          }
        },
      },
    },
  );

  // Triggers token refresh if expired. We intentionally ignore the result —
  // the side effect (cookie mutation) is what matters.
  await supabase.auth.getUser();

  return response;
}
