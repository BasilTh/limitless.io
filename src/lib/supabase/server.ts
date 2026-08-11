/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  Supabase — Server Client
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Server-side Supabase instance for Route Handlers, Server Components, and
 *  Server Actions. Reads/writes auth cookies via Next's `cookies()` API so
 *  every query executes with the caller's JWT — RLS enforcement depends on
 *  this (spec §Non-Functional §Security: "users can only read/write their
 *  own profile and save data").
 *
 *  Why a factory, not a singleton:
 *   - `cookies()` is request-scoped; capturing it at module load would
 *     cross-contaminate requests in a serverless instance.
 *   - Each RSC/Route Handler call should allocate a fresh client bound to
 *     its own cookie store.
 *
 *  The `set`/`remove` handlers swallow errors because Server Components
 *  cannot mutate cookies (only Route Handlers, Server Actions, and
 *  middleware can). When called from an RSC, session refresh writes are
 *  no-ops — that's fine because the middleware (`src/middleware.ts`)
 *  refreshes the session on every request before any RSC runs.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/game/types";

function readEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `[supabase/server] Missing required environment variable: ${name}. ` +
        `Add it to .env.local — see Supabase project settings → API.`,
    );
  }
  return value;
}

/**
 * Create a request-scoped Supabase client for server-side use.
 *
 * IMPORTANT: `await` this call — Next 15's `cookies()` is async. If you see
 * a TypeScript error about awaiting a non-Promise, check your Next version.
 */
export async function createClient(): Promise<SupabaseClient<Database>> {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    readEnv("NEXT_PUBLIC_SUPABASE_URL"),
    readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options as CookieOptions);
            }
          } catch {
            // Server Components cannot set cookies — middleware handles
            // session refresh on every request, so this is a safe no-op.
          }
        },
      },
    },
  );
}

/** Fully-typed server client shape for function signatures. */
export type TypedSupabaseServerClient = SupabaseClient<Database>;
