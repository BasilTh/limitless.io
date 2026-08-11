/**
 * Edge Middleware — Limitless.io v2.0
 *
 * Responsibilities (in order):
 *   1. Refresh the Supabase auth session on every request so Server
 *      Components always see a valid JWT (cookies set on response).
 *   2. Route protection:
 *      - Authenticated users are redirected away from /login and /signup.
 *      - Unauthenticated users are redirected away from /dashboard and
 *        any other protected segments (added here as the app grows).
 *
 * Security note: auth.getUser() is the ONLY authoritative check — never
 * trust the session object without calling getUser(). Supabase validates
 * the JWT against the server on every call.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/game/types";

/** Routes that authenticated users should NOT reach. */
const AUTH_ONLY_ROUTES = ["/login", "/signup"];

/** Routes that require an authenticated session. */
const PROTECTED_ROUTES = ["/dashboard", "/quest", "/interview", "/avatar"];

function readEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY"): string {
  const value = process.env[name];
  if (!value) throw new Error(`[middleware] Missing env var: ${name}`);
  return value;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Build a mutable response envelope — cookies will be mirrored onto it.
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  // Create a Supabase client bound to the request/response cookie pair.
  const supabase = createServerClient<Database>(
    readEnv("NEXT_PUBLIC_SUPABASE_URL"),
    readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Mirror refreshed cookies onto both the request (downstream
          // handlers in the same invocation) and the response (browser).
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // getUser() refreshes the token if near expiry (side-effect: sets cookies).
  // IMPORTANT: use getUser(), not getSession() — getSession() does not verify
  // the JWT against Supabase and can be spoofed by a modified cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // ── Route protection ───────────────────────────────────────────────────

  const isAuthOnlyRoute = AUTH_ONLY_ROUTES.some((r) => pathname.startsWith(r));
  const isProtectedRoute = PROTECTED_ROUTES.some((r) => pathname.startsWith(r));

  if (user && isAuthOnlyRoute) {
    // Logged-in user hitting /login or /signup → send to root.
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!user && isProtectedRoute) {
    // Unauthenticated user hitting a protected route → send to login.
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match every path except:
     *   - _next/static  (static files)
     *   - _next/image   (image optimisation)
     *   - favicon.ico, favicon.svg
     *   - Common static asset extensions
     */
    "/((?!_next/static|_next/image|favicon\\.(?:ico|svg)|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?)$).*)",
  ],
};
