/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  Supabase — Browser Client
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Client-side Supabase instance for use in Client Components, Zustand
 *  stores, and browser event handlers. Uses `@supabase/ssr`'s browser helper
 *  so auth state rides on SSR-compatible cookies (never localStorage) — this
 *  is a security requirement from the spec (§Non-Functional §Security).
 *
 *  Usage:
 *    import { createClient } from "@/lib/supabase/client";
 *    const supabase = createClient();
 *    const { data } = await supabase.from("profiles").select("*").single();
 *
 *  Do NOT import this module from Server Components, Route Handlers, or
 *  Middleware — use `@/lib/supabase/server` or `@/lib/supabase/middleware`
 *  instead. Importing the browser client on the server will silently
 *  disconnect auth from the request cookie store.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/game/types";

/**
 * Fail loudly at module load if environment is misconfigured. These values
 * are public (exposed to the browser) but still required — a missing key
 * should surface during `next dev` / build, not silently at first query.
 */
function readPublicEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `[supabase/client] Missing required environment variable: ${name}. ` +
        `Add it to .env.local — see Supabase project settings → API.`,
    );
  }
  return value;
}

/**
 * Create a new browser-side Supabase client bound to the `Database` schema.
 *
 * This is intentionally a factory (not a module-level singleton) to match
 * `@supabase/ssr` guidance — each Client Component mount gets a fresh binding
 * against the current cookie store, avoiding stale auth state across Fast
 * Refresh and React strict-mode double-renders.
 */
export function createClient(): SupabaseClient<Database> {
  return createBrowserClient<Database>(
    readPublicEnv("NEXT_PUBLIC_SUPABASE_URL"),
    readPublicEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  );
}

/** Convenience re-export: the fully-typed client shape for function signatures. */
export type TypedSupabaseClient = SupabaseClient<Database>;
