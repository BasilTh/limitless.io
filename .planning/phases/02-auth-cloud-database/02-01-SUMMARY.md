---
phase: 02-auth-cloud-database
plan: 01
subsystem: auth
tags: [supabase, next.js, middleware, postgresql, rls, ssr, cookies]

# Dependency graph
requires:
  - phase: 01-ai-experience-fix
    provides: Stable Next.js 15 App Router foundation with existing page.tsx SaveState interface
provides:
  - Supabase browser client (createBrowserClient) at src/lib/supabase/client.ts
  - Supabase server client (createServerClient with cookie handling) at src/lib/supabase/server.ts
  - Next.js middleware that refreshes auth session on every request and redirects unauthenticated users to /login
  - game_state PostgreSQL table DDL with full RLS policies and auto-updated_at trigger
  - .env.local.example documenting all required env vars
  - 02-USER-SETUP.md guiding user through Supabase project creation and schema execution
affects: [02-02-auth-ui, 02-03-cloud-sync, any phase that reads/writes game state to Supabase]

# Tech tracking
tech-stack:
  added: ["@supabase/supabase-js", "@supabase/ssr"]
  patterns:
    - "Browser/server client split: client.ts for Client Components, server.ts for Server Components and Route Handlers"
    - "Cookie-based session management via @supabase/ssr createServerClient"
    - "RLS-enforced per-user data isolation on game_state table"
    - "Middleware session refresh pattern (no logic between createServerClient and getUser)"

key-files:
  created:
    - src/lib/supabase/client.ts
    - src/lib/supabase/server.ts
    - src/middleware.ts
    - supabase/schema.sql
    - .env.local.example
    - .planning/phases/02-auth-cloud-database/02-USER-SETUP.md
  modified:
    - package.json (added @supabase/supabase-js, @supabase/ssr)
    - .gitignore (allow .env*.example files)

key-decisions:
  - "Use @supabase/ssr createBrowserClient / createServerClient split for App Router cookie-based auth (matches Supabase official docs)"
  - "Store all SaveState fields as JSONB columns in a single game_state row per user for simplicity"
  - "Updated .gitignore to allow .env*.example files so documentation is versioned"
  - "Middleware redirects all unauthenticated requests to /login, excluding /login, /auth, and static assets"

patterns-established:
  - "Browser client: import from src/lib/supabase/client.ts in 'use client' components"
  - "Server client: import from src/lib/supabase/server.ts in async server components, route handlers, server actions"
  - "Middleware: session refresh must call getUser() immediately after createServerClient with no intervening logic"

requirements-completed: [AUTH-01, AUTH-02, AUTH-03, AUTH-04, CLOUD-01, CLOUD-02, CLOUD-03, CLOUD-04, CLOUD-05, CLOUD-06]

# Metrics
duration: 5min
completed: 2026-03-31
---

# Phase 2 Plan 01: Supabase Infrastructure Setup Summary

**Supabase @supabase/ssr browser/server client split with Next.js session-refresh middleware and RLS-protected game_state PostgreSQL table**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-31T10:35:34Z
- **Completed:** 2026-03-31T10:41:25Z
- **Tasks:** 5
- **Files modified:** 8

## Accomplishments
- Installed @supabase/supabase-js and @supabase/ssr and created browser/server client modules
- Created Next.js middleware that refreshes the Supabase session on every request and guards all routes from unauthenticated access
- Wrote complete Supabase SQL schema for game_state table mapping all SaveState fields, with RLS policies and auto-updated_at trigger
- Created .env.local.example and 02-USER-SETUP.md to guide user through Supabase project provisioning

## Task Commits

Each task was committed atomically:

1. **Task 1: Install Supabase packages** - `269f936` (chore)
2. **Task 2: Create Supabase browser and server clients** - `190f55a` (feat)
3. **Task 3: Create Next.js auth middleware** - `c64b375` (feat)
4. **Task 4: Write Supabase schema SQL** - `2327a11` (feat)
5. **Task 5: Update .env.local.example and create USER-SETUP.md** - `5bffb84` (chore)

## Files Created/Modified
- `src/lib/supabase/client.ts` - Browser Supabase client using createBrowserClient (for Client Components)
- `src/lib/supabase/server.ts` - Server Supabase client using createServerClient with cookie handling (for Server Components, Route Handlers, Server Actions)
- `src/middleware.ts` - Session refresh on every request, redirects unauthenticated users to /login
- `supabase/schema.sql` - game_state table DDL with all SaveState columns, RLS policies, and auto-updated_at trigger
- `.env.local.example` - Documents GROQ_API_KEY and both NEXT_PUBLIC_SUPABASE_* vars
- `.planning/phases/02-auth-cloud-database/02-USER-SETUP.md` - 4-step guide: create Supabase project, add env vars, run schema, verify
- `package.json` / `package-lock.json` - Added @supabase/supabase-js, @supabase/ssr
- `.gitignore` - Added `!.env*.example` exception to allow example files

## Decisions Made
- Used @supabase/ssr createBrowserClient / createServerClient split, which is the current Supabase-recommended pattern for Next.js App Router
- All SaveState JSONB columns in a single game_state row per user — avoids table joins, matches the existing flat SaveState interface in page.tsx
- Updated .gitignore to allow .env*.example so the documentation file can be versioned

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Updated .gitignore to allow .env*.example**
- **Found during:** Task 5 (env file and user setup)
- **Issue:** .gitignore had `.env*` pattern which blocked committing .env.local.example. The example file is documentation (not a secrets file) and must be versioned.
- **Fix:** Added `!.env*.example` exception line to .gitignore
- **Files modified:** .gitignore
- **Verification:** git add succeeded, file committed
- **Committed in:** 5bffb84 (Task 5 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Auto-fix necessary to version the example file. No scope creep.

## Issues Encountered
None — all tasks executed cleanly. TypeScript compiled without errors at each verification step.

## User Setup Required

**External services require manual configuration.** See [02-USER-SETUP.md](./02-USER-SETUP.md) for:
- Create Supabase project at https://supabase.com/dashboard
- Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local
- Run supabase/schema.sql in the Supabase SQL Editor
- Verify app loads at /login after `npm run dev`

## Next Phase Readiness
- Plan 02 (auth UI) can build the /login and /auth/callback pages using the clients from this plan
- Plan 03 (cloud sync) can import createClient() from src/lib/supabase/server.ts or client.ts to read/write game_state
- No blockers — all infrastructure in place once user completes Supabase project setup

---
*Phase: 02-auth-cloud-database*
*Completed: 2026-03-31*

## Self-Check: PASSED

All 7 required files found. All 5 task commits verified in git history.
