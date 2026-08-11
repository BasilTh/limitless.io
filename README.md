# limitless.io

A gamified productivity platform — RPG-style quests, an evolving avatar, and an AI companion, built as a full-stack Next.js application.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Supabase (Postgres, Auth, RLS) · Zustand · D3.js · Vercel AI SDK

## What's in this repo

The project is mid-rebuild (v2), docs-first:

- [`docs/architecture.md`](docs/architecture.md) — full system architecture
- [`docs/adr/`](docs/adr/) — architecture decision records: multi-provider AI routing, leaky-bucket rate limiting, avatar DNA encoding, rolling AI memory context
- [`docs/schema.sql`](docs/schema.sql) + [`supabase/`](supabase/) — Postgres schema with row-level security
- [`specs/v2-core-journey.spec.md`](specs/v2-core-journey.spec.md) — core user journey spec
- [`src/`](src/) — auth flow (Supabase SSR + middleware), game domain types, Zustand stores, UI primitives

The v1 build — quest dashboard, D3.js scrollytelling onboarding, avatar appearance layers, AI chat panel — lives in this repo's commit history.

## Running locally

```bash
npm install
cp .env.local.example .env.local   # add your Supabase + AI provider keys
npm run dev
```

## Status

Active work in progress. v2 auth and domain foundation are done; the onboarding journey and quest engine are next.
