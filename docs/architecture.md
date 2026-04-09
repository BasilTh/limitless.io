# Limitless.io v2.0 — System Architecture

## High-Level Architecture

```
┌───────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Next.js 15 / React 19)                   │
│                                                                               │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  ┌────────────────────┐  │
│  │ Journey FSM │  │ Zustand Store│  │ D3+Scrollama│  │  Web Audio API     │  │
│  │ (4 states)  │──│ 3 slices     │──│ ScrollNodes │  │  SFX Manager       │  │
│  └─────────────┘  └──────────────┘  └─────────────┘  └────────────────────┘  │
│         │               │                                                     │
│  ┌──────▼───────────────▼───────────────────────────────────────────────┐     │
│  │                    Route Groups                                      │     │
│  │  (auth)/signup,login  │ (onboarding)/interview,avatar │ (game)/dash  │     │
│  └──────────────────────────────────────────────────────────────────────┘     │
└───────────────────────┬───────────────────────────────────────────────────────┘
                        │ HTTPS
                        ▼
┌───────────────────────────────────────────────────────────────────────────────┐
│                          SERVER (Next.js API Routes)                          │
│                                                                               │
│  ┌────────────────┐  ┌──────────────────┐  ┌──────────────────────────────┐  │
│  │ /api/ai        │  │ /api/quests      │  │ /api/interview               │  │
│  │ Provider Router │  │ generate/complete│  │ probe/save                   │  │
│  └───────┬────────┘  └────────┬─────────┘  └──────────────┬───────────────┘  │
│          │                    │                             │                  │
│  ┌───────▼────────────────────▼─────────────────────────────▼──────────────┐  │
│  │                     Rate Limiter (Leaky Bucket)                         │  │
│  │                     Redis + Atomic Lua Scripts                          │  │
│  └───────┬────────────────────┬─────────────────────────────┬──────────────┘  │
│          │                    │                             │                  │
│  ┌───────▼────────┐  ┌───────▼─────────┐  ┌──────────────▼───────────────┐  │
│  │ Vercel AI SDK  │  │ Quest Engine    │  │ Supabase Client (server)     │  │
│  │ Multi-Provider │  │ Archetype+AI    │  │ RLS-enforced queries         │  │
│  │ Gemini/Claude  │  │ Hybrid Gen      │  │                              │  │
│  └────────────────┘  └─────────────────┘  └──────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌───────────────────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                                          │
│                                                                               │
│  ┌─────────────────────────┐       ┌──────────────────────────────────────┐  │
│  │   Supabase (Postgres)   │       │         Upstash Redis                │  │
│  │                         │       │                                      │  │
│  │  profiles               │       │  rate_limit:{user}:{endpoint}        │  │
│  │  quests                 │       │  Leaky bucket counters               │  │
│  │  ai_memory              │       │  TTL-managed, no persistence needed  │  │
│  │  quest_archetypes       │       │                                      │  │
│  │  avatar_layers          │       └──────────────────────────────────────┘  │
│  │  inventory              │                                                 │
│  └─────────────────────────┘                                                 │
└───────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Modular SVG Avatar Schema

### Layer Architecture

The avatar is a composite of 6 independently-selectable SVG layers, stacked via absolute positioning in a fixed-dimension container. Each layer is a self-contained SVG file that aligns to a shared 400x600 viewport grid.

```
┌──────────────────────────────────┐
│           Avatar Frame           │
│         400 x 600 SVG           │
│                                  │
│  z-index stacking (bottom→top):  │
│                                  │
│  ┌────────────────────────┐      │
│  │ L1: Environment (z:10) │ ◄── Background aura, particle field, glow ring
│  ├────────────────────────┤      │
│  │ L2: Clothes     (z:20) │ ◄── Torso armor, jacket, robe, vest
│  ├────────────────────────┤      │
│  │ L3: Head        (z:30) │ ◄── Hair style, helmet, hood, mask base
│  ├────────────────────────┤      │
│  │ L4: Eyes        (z:40) │ ◄── Eye shape, glow color, visor, scar overlay
│  ├────────────────────────┤      │
│  │ L5: Mouth       (z:50) │ ◄── Expression: neutral, smirk, mask lower
│  ├────────────────────────┤      │
│  │ L6: Weapons     (z:60) │ ◄── Held weapon, shoulder mount, back sheath
│  └────────────────────────┘      │
└──────────────────────────────────┘
```

### Layer Catalog

| Layer | Slot | Variants (MVP) | Variant IDs | Notes |
|-------|------|-----------------|-------------|-------|
| L1 | Environment | 4 | `env_void`, `env_flame`, `env_frost`, `env_grid` | Pure CSS/SVG radial gradients + particle paths |
| L2 | Clothes | 5 | `clo_robe`, `clo_armor`, `clo_jacket`, `clo_vest`, `clo_bare` | Largest SVG — defines silhouette |
| L3 | Head | 5 | `head_mohawk`, `head_hood`, `head_helmet`, `head_buzz`, `head_long` | Clips to head region of viewport |
| L4 | Eyes | 4 | `eye_sharp`, `eye_visor`, `eye_scar`, `eye_glow` | Smallest SVG — just the eye area |
| L5 | Mouth | 3 | `mou_neutral`, `mou_smirk`, `mou_mask` | Expression layer |
| L6 | Weapons | 4 | `wpn_blade`, `wpn_staff`, `wpn_pistol`, `wpn_none` | Anchored to hand position on clothes layer |

**Total unique combinations:** 4 x 5 x 5 x 4 x 3 x 4 = **4,800 avatars**

### Character String Encoding

Every avatar is uniquely described by a single deterministic string — the **Avatar DNA**. This is the canonical representation stored in the database and used for rendering, sharing, and caching.

```
Format:  {env}:{clo}:{head}:{eye}:{mou}:{wpn}:{palette}:{sigil}

Example: env_frost:clo_armor:head_hood:eye_visor:mou_mask:wpn_blade:cy:wolf
```

| Segment | Position | Values | Bytes |
|---------|----------|--------|-------|
| Environment | 1 | `env_void`, `env_flame`, `env_frost`, `env_grid` | 4-9 |
| Clothes | 2 | `clo_robe`, `clo_armor`, `clo_jacket`, `clo_vest`, `clo_bare` | 7-10 |
| Head | 3 | `head_mohawk`, `head_hood`, `head_helmet`, `head_buzz`, `head_long` | 8-12 |
| Eyes | 4 | `eye_sharp`, `eye_visor`, `eye_scar`, `eye_glow` | 8-10 |
| Mouth | 5 | `mou_neutral`, `mou_smirk`, `mou_mask` | 7-11 |
| Weapon | 6 | `wpn_blade`, `wpn_staff`, `wpn_pistol`, `wpn_none` | 7-10 |
| Palette | 7 | `cy` (cyan), `mg` (magenta), `gd` (gold), `rd` (red) | 2 |
| Sigil | 8 | `blade`, `wolf`, `crown` | 5-6 |

**Max string length:** ~85 characters. Fits in a single `VARCHAR(100)` column.

### Palette → CSS Variable Mapping

The `palette` segment drives color theming across all SVG layers via CSS custom properties:

```css
/* Applied to the avatar container — all child SVGs inherit */
.avatar-frame[data-palette="cy"] {
  --avatar-primary:   var(--nc-neon-cyan);     /* #00f0ff */
  --avatar-secondary: var(--nc-neon-magenta);   /* #ff00aa */
  --avatar-glow:      rgba(0, 240, 255, 0.4);
}
.avatar-frame[data-palette="mg"] {
  --avatar-primary:   var(--nc-neon-magenta);
  --avatar-secondary: var(--nc-neon-cyan);
  --avatar-glow:      rgba(255, 0, 170, 0.4);
}
.avatar-frame[data-palette="gd"] {
  --avatar-primary:   var(--nc-neon-gold);
  --avatar-secondary: var(--nc-neon-cyan);
  --avatar-glow:      rgba(255, 215, 0, 0.4);
}
.avatar-frame[data-palette="rd"] {
  --avatar-primary:   var(--nc-neon-red);
  --avatar-secondary: var(--nc-neon-magenta);
  --avatar-glow:      rgba(255, 32, 64, 0.4);
}
```

Inside each SVG file, color targets use `currentColor` or `var(--avatar-primary)`:
```svg
<path d="..." fill="var(--avatar-primary)" opacity="0.8" />
<circle cx="200" cy="180" r="6" fill="var(--avatar-glow)" />
```

### Rendering Pipeline

```typescript
// AvatarRenderer.tsx
interface AvatarDNA {
  env: string; clo: string; head: string;
  eye: string; mou: string; wpn: string;
  palette: string; sigil: string;
}

function parseAvatarDNA(dna: string): AvatarDNA {
  const [env, clo, head, eye, mou, wpn, palette, sigil] = dna.split(':');
  return { env, clo, head, eye, mou, wpn, palette, sigil };
}

function AvatarRenderer({ dna }: { dna: string }) {
  const parts = parseAvatarDNA(dna);
  // Dynamic import each SVG layer component
  // Stack in z-order within avatar-frame container
  // Apply data-palette attribute for CSS variable injection
}
```

### SVG File Organization

```
public/
  avatar/
    env/
      env_void.svg
      env_flame.svg
      env_frost.svg
      env_grid.svg
    clo/
      clo_robe.svg
      clo_armor.svg
      ...
    head/
    eye/
    mou/
    wpn/
```

Each SVG file:
- ViewBox: `0 0 400 600` (shared across all layers)
- Uses `var(--avatar-primary)` and `var(--avatar-secondary)` for colored elements
- Transparent background (layers stack)
- No embedded fonts (CSS handles typography)
- Optimized: < 5KB per layer after SVGO

---

## 2. Redis-Backed Leaky Bucket Rate Limiter

### Why Redis + Leaky Bucket

LLM API calls during AI Interview (probing follow-ups) and Quest Generation (6 quests x AI flavor) are the most expensive operations. We need to:

1. **Pace** requests so a single user can't exhaust provider rate limits
2. **Protect** against burst abuse (rapid-fire interview answers)
3. **Share** rate limit state across serverless function instances (Vercel Edge)
4. **Be atomic** — no race conditions between concurrent requests

A **Leaky Bucket** algorithm is ideal: it smooths bursts into a steady drip rate. Redis provides the shared atomic state. **Upstash Redis** is the provider — it offers a REST-based Redis compatible with Vercel serverless (no persistent TCP connection required).

### Algorithm Design

```
┌────────────────────────────────────────────────────────┐
│                  LEAKY BUCKET MODEL                     │
│                                                         │
│  Bucket capacity: C tokens                              │
│  Leak rate: R tokens per second                         │
│  Current level: L tokens (stored in Redis)              │
│  Last update: T timestamp (stored in Redis)             │
│                                                         │
│  On request:                                            │
│    elapsed = now - T                                    │
│    leaked  = elapsed * R                                │
│    L_new   = max(0, L - leaked)                         │
│    if L_new + cost <= C:                                │
│      L_new += cost                                      │
│      ALLOW (update L and T in Redis)                    │
│    else:                                                │
│      DENY (return retry_after = (L_new + cost - C) / R) │
│                                                         │
└────────────────────────────────────────────────────────┘
```

### Rate Limit Configurations

| Endpoint | Bucket Capacity | Leak Rate | Cost per Call | Effective Max Burst | Sustained Rate |
|----------|-----------------|-----------|---------------|---------------------|----------------|
| `/api/interview/probe` | 8 tokens | 2/sec | 1 token | 8 rapid calls | 2 calls/sec |
| `/api/quests/generate` | 10 tokens | 1/sec | 6 tokens (batch) | 1 generation | 1 gen/10sec |
| `/api/ai` (general) | 20 tokens | 5/sec | 1 token | 20 rapid calls | 5 calls/sec |

### Atomic Lua Script

This is the core — a single Lua script executed atomically on Redis. No race conditions, no WATCH/MULTI overhead.

```lua
-- leaky_bucket.lua
-- KEYS[1] = rate limit key (e.g., "rl:{user_id}:{endpoint}")
-- ARGV[1] = bucket capacity (C)
-- ARGV[2] = leak rate per second (R)
-- ARGV[3] = cost of this request
-- ARGV[4] = current timestamp in milliseconds
-- ARGV[5] = TTL in seconds for the key

local key       = KEYS[1]
local capacity  = tonumber(ARGV[1])
local leak_rate = tonumber(ARGV[2])
local cost      = tonumber(ARGV[3])
local now_ms    = tonumber(ARGV[4])
local ttl       = tonumber(ARGV[5])

-- Fetch current bucket state
local data = redis.call('HMGET', key, 'level', 'last_ms')
local level   = tonumber(data[1]) or 0
local last_ms = tonumber(data[2]) or now_ms

-- Calculate leaked tokens since last request
local elapsed_sec = (now_ms - last_ms) / 1000.0
local leaked      = elapsed_sec * leak_rate
local new_level   = math.max(0, level - leaked)

-- Check if request fits
if new_level + cost <= capacity then
  -- ALLOW: add cost to bucket, update timestamp
  new_level = new_level + cost
  redis.call('HMSET', key, 'level', new_level, 'last_ms', now_ms)
  redis.call('EXPIRE', key, ttl)
  return {1, 0}  -- {allowed=1, retry_after_ms=0}
else
  -- DENY: calculate when enough tokens will have leaked
  local deficit       = (new_level + cost) - capacity
  local retry_after_s = deficit / leak_rate
  local retry_ms      = math.ceil(retry_after_s * 1000)
  -- Still update the leak state (time passed, tokens leaked)
  redis.call('HMSET', key, 'level', new_level, 'last_ms', now_ms)
  redis.call('EXPIRE', key, ttl)
  return {0, retry_ms}  -- {allowed=0, retry_after_ms}
end
```

### TypeScript Integration

```typescript
// src/lib/rate-limit/leaky-bucket.ts
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Pre-loaded Lua script SHA (loaded once on cold start)
const LUA_SCRIPT = `...`; // The Lua script above

interface BucketConfig {
  capacity: number;    // Max tokens
  leakRate: number;    // Tokens leaked per second
  cost: number;        // Tokens consumed per request
  ttl: number;         // Key TTL in seconds
}

interface RateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

const CONFIGS: Record<string, BucketConfig> = {
  'interview_probe':  { capacity: 8,  leakRate: 2, cost: 1, ttl: 60 },
  'quest_generate':   { capacity: 10, leakRate: 1, cost: 6, ttl: 120 },
  'ai_general':       { capacity: 20, leakRate: 5, cost: 1, ttl: 60 },
};

export async function checkRateLimit(
  userId: string,
  endpoint: string
): Promise<RateLimitResult> {
  const config = CONFIGS[endpoint];
  if (!config) return { allowed: true, retryAfterMs: 0 };

  const key = `rl:${userId}:${endpoint}`;
  const nowMs = Date.now();

  const [allowed, retryMs] = await redis.eval(
    LUA_SCRIPT,
    [key],
    [config.capacity, config.leakRate, config.cost, nowMs, config.ttl]
  ) as [number, number];

  return {
    allowed: allowed === 1,
    retryAfterMs: retryMs,
  };
}
```

### API Route Middleware Pattern

```typescript
// src/lib/rate-limit/middleware.ts
import { checkRateLimit } from './leaky-bucket';
import { NextResponse } from 'next/server';

export function withRateLimit(endpoint: string) {
  return async function rateLimit(userId: string) {
    const result = await checkRateLimit(userId, endpoint);
    if (!result.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limited',
          retry_after_ms: result.retryAfterMs,
          message: 'System overload... cooling down, Hunter.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil(result.retryAfterMs / 1000)),
            'X-RateLimit-RetryAfter-Ms': String(result.retryAfterMs),
          },
        }
      );
    }
    return null; // Proceed
  };
}

// Usage in API route:
// const denied = await withRateLimit('interview_probe')(userId);
// if (denied) return denied;
```

### Failure Mode

If Upstash Redis is unreachable:
- **Fail open** — allow the request (degrade to no rate limiting)
- Log the Redis failure for monitoring
- Rationale: better to risk a few extra LLM calls than to block all users during a Redis outage

---

## 3. Database Schema (Supabase / Postgres)

### Entity Relationship Diagram

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────────────┐
│   profiles   │     │      quests      │     │    ai_memory         │
│──────────────│     │──────────────────│     │──────────────────────│
│ id (PK)      │──┐  │ id (PK)          │     │ id (PK)              │
│ user_id (FK) │  │  │ user_id (FK)     │──┐  │ user_id (FK)         │
│ name         │  │  │ archetype_id(FK) │  │  │ context_key          │
│ occupation   │  │  │ day_key          │  │  │ role                 │
│ category     │  │  │ title            │  │  │ content              │
│ focus_areas  │  │  │ flavor           │  │  │ token_count          │
│ archetype    │  │  │ tag              │  │  │ created_at           │
│ avatar_dna   │  │  │ tier             │  │  └──────────────────────┘
│ job_path     │  │  │ base_xp          │  │
│ xp           │  │  │ base_gold        │  │  ┌──────────────────────┐
│ gold         │  │  │ completed        │  │  │  quest_archetypes    │
│ level        │  │  │ completed_at     │  │  │──────────────────────│
│ rank         │  └──│ created_at       │  │  │ id (PK)              │
│ interview_c  │     └──────────────────┘  │  │ name                 │
│ avatar_c     │                            │  │ category_tags        │
│ onboard_c    │     ┌──────────────────┐  │  │ base_xp              │
│ created_at   │     │    inventory     │  │  │ base_gold            │
│ updated_at   │     │──────────────────│  │  │ tier                 │
└──────────────┘     │ id (PK)          │  │  │ prompt_template      │
                      │ user_id (FK)     │──┘  │ active               │
                      │ item_id          │     └──────────────────────┘
                      │ slot             │
                      │ equipped         │     ┌──────────────────────┐
                      │ acquired_at      │     │   avatar_layers      │
                      └──────────────────┘     │──────────────────────│
                                                │ id (PK)              │
                                                │ layer_type           │
                                                │ variant_id           │
                                                │ svg_path             │
                                                │ display_name         │
                                                │ unlock_condition     │
                                                └──────────────────────┘
```

### Full SQL Schema

```sql
-- ============================================================================
-- Limitless.io v2.0 — Database Schema
-- Target: Supabase (PostgreSQL 15+)
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ────────────────────────────────────────────────────────────────────────────
-- PROFILES — Core user state, journey progress, game stats
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE profiles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Identity (set during AI Interview)
  name            TEXT,
  occupation      TEXT,
  category        TEXT CHECK (category IN ('interior_design','developer','student','generic')),
  focus_areas     TEXT[] DEFAULT '{}',
  archetype       TEXT CHECK (archetype IN ('power','wealth','ascension')),

  -- Avatar (set during Avatar Creation)
  avatar_dna      VARCHAR(100),  -- "env_frost:clo_armor:head_hood:eye_visor:mou_mask:wpn_blade:cy:wolf"
  sigil           TEXT CHECK (sigil IN ('blade','wolf','crown')),
  job_path        TEXT,

  -- Game state (mutated during gameplay)
  xp              INTEGER NOT NULL DEFAULT 0,
  gold            INTEGER NOT NULL DEFAULT 0,
  level           INTEGER NOT NULL DEFAULT 1,
  rank            TEXT NOT NULL DEFAULT 'E' CHECK (rank IN ('E','D','C','B','A','S')),

  -- Penalty / decay state
  penalty_active  BOOLEAN NOT NULL DEFAULT false,
  failure_days    INTEGER NOT NULL DEFAULT 0,
  decay_active    BOOLEAN NOT NULL DEFAULT false,
  rusted          BOOLEAN NOT NULL DEFAULT false,

  -- Journey state flags
  interview_complete  BOOLEAN NOT NULL DEFAULT false,
  avatar_complete     BOOLEAN NOT NULL DEFAULT false,
  onboarding_complete BOOLEAN NOT NULL DEFAULT false,

  -- Preferences
  sound_enabled   BOOLEAN NOT NULL DEFAULT true,

  -- Timestamps
  last_day_key    TEXT,  -- "2026-04-09" — tracks daily quest generation
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast profile lookup by auth user
CREATE INDEX idx_profiles_user_id ON profiles(user_id);


-- ────────────────────────────────────────────────────────────────────────────
-- QUEST ARCHETYPES — Handcrafted mission templates (seeded, not user-created)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE quest_archetypes (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             TEXT NOT NULL UNIQUE,      -- "Supply Run", "Data Heist", etc.
  slug             TEXT NOT NULL UNIQUE,      -- "supply_run", "data_heist"
  category_tags    TEXT[] NOT NULL,           -- ["deepwork","technical"] — matches focus_areas
  base_xp          INTEGER NOT NULL,
  base_gold        INTEGER NOT NULL,
  tier             TEXT NOT NULL DEFAULT 'common' CHECK (tier IN ('common','elite','boss')),
  prompt_template  TEXT NOT NULL,             -- AI prompt template with {placeholders}
  active           BOOLEAN NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- ────────────────────────────────────────────────────────────────────────────
-- QUESTS — Daily generated quests per user
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE quests (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  archetype_id    UUID NOT NULL REFERENCES quest_archetypes(id),

  day_key         TEXT NOT NULL,              -- "2026-04-09"
  title           TEXT NOT NULL,              -- AI-generated creative title
  flavor          TEXT,                       -- AI-generated narrative flavor
  tag             TEXT NOT NULL,              -- Quest category tag
  tier            TEXT NOT NULL DEFAULT 'common' CHECK (tier IN ('common','elite','boss')),
  base_xp         INTEGER NOT NULL,
  base_gold       INTEGER NOT NULL,
  awarded_xp      INTEGER,                   -- Actual XP after job path multiplier (set on complete)
  awarded_gold    INTEGER,                   -- Actual gold after multiplier

  completed       BOOLEAN NOT NULL DEFAULT false,
  completed_at    TIMESTAMPTZ,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Composite index: fetch today's quests for a user
CREATE INDEX idx_quests_user_day ON quests(user_id, day_key);
-- Index for completion analytics
CREATE INDEX idx_quests_completed ON quests(user_id, completed, day_key);


-- ────────────────────────────────────────────────────────────────────────────
-- AI MEMORY — Persistent conversation context for the AI Warden
-- ────────────────────────────────────────────────────────────────────────────
-- Stores summarized conversation history so the AI Warden "remembers" the user
-- across sessions. NOT a full chat log — it's a rolling window of compressed
-- context that's prepended to AI prompts.
CREATE TABLE ai_memory (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Context key allows multiple memory streams
  -- "warden"    = ongoing AI Warden conversation context
  -- "interview" = interview answers and AI observations
  -- "quest_log" = compressed quest completion patterns
  context_key     TEXT NOT NULL CHECK (context_key IN ('warden','interview','quest_log')),

  role            TEXT NOT NULL CHECK (role IN ('system','assistant','user','summary')),
  content         TEXT NOT NULL,
  token_count     INTEGER NOT NULL DEFAULT 0,  -- Estimated tokens for context budgeting

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fetch memory by user and context, ordered for prompt assembly
CREATE INDEX idx_ai_memory_user_ctx ON ai_memory(user_id, context_key, created_at);

-- Context budget management: keep only recent entries per user per context
-- (Enforced at application layer — summarize and compact when total tokens > 4000)


-- ────────────────────────────────────────────────────────────────────────────
-- AVATAR LAYERS — Registry of available SVG layer options
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE avatar_layers (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  layer_type       TEXT NOT NULL CHECK (layer_type IN ('env','clo','head','eye','mou','wpn')),
  variant_id       TEXT NOT NULL UNIQUE,       -- "env_void", "clo_armor", etc.
  svg_path         TEXT NOT NULL,              -- "/avatar/env/env_void.svg"
  display_name     TEXT NOT NULL,              -- "Void Aura"

  -- Unlock conditions (NULL = always available)
  unlock_condition JSONB,  -- e.g., {"min_level": 10} or {"rank": "B"} or null
  sort_order       INTEGER NOT NULL DEFAULT 0,

  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fetch all layers of a type for the picker UI
CREATE INDEX idx_avatar_layers_type ON avatar_layers(layer_type, sort_order);


-- ────────────────────────────────────────────────────────────────────────────
-- INVENTORY — User-owned items (future: Armory/Shop)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE inventory (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id         TEXT NOT NULL,               -- Reference to item catalog
  slot            TEXT NOT NULL CHECK (slot IN ('weapon','armor','trinket')),
  equipped        BOOLEAN NOT NULL DEFAULT false,
  acquired_at     TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(user_id, item_id)  -- Can't own duplicates
);

CREATE INDEX idx_inventory_user ON inventory(user_id, equipped);


-- ────────────────────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY — Users can only access their own data
-- ────────────────────────────────────────────────────────────────────────────

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;

-- Profiles: user reads/writes own row only
CREATE POLICY profiles_self ON profiles
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Quests: user reads/writes own quests only
CREATE POLICY quests_self ON quests
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- AI Memory: user reads/writes own memory only
CREATE POLICY ai_memory_self ON ai_memory
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Inventory: user reads/writes own inventory only
CREATE POLICY inventory_self ON inventory
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Quest archetypes: readable by all authenticated users, writable by none (admin-seeded)
ALTER TABLE quest_archetypes ENABLE ROW LEVEL SECURITY;
CREATE POLICY archetypes_read ON quest_archetypes
  FOR SELECT USING (auth.role() = 'authenticated');

-- Avatar layers: readable by all authenticated users
ALTER TABLE avatar_layers ENABLE ROW LEVEL SECURITY;
CREATE POLICY layers_read ON avatar_layers
  FOR SELECT USING (auth.role() = 'authenticated');


-- ────────────────────────────────────────────────────────────────────────────
-- FUNCTIONS — Server-side game logic (called via Supabase RPC)
-- ────────────────────────────────────────────────────────────────────────────

-- Complete a quest: atomically update quest + profile XP/gold/level/rank
CREATE OR REPLACE FUNCTION complete_quest(
  p_quest_id UUID,
  p_user_id UUID,
  p_job_multiplier NUMERIC DEFAULT 1.0
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_quest     quests%ROWTYPE;
  v_awarded_xp   INTEGER;
  v_awarded_gold INTEGER;
  v_new_xp    INTEGER;
  v_new_level INTEGER;
  v_new_rank  TEXT;
BEGIN
  -- Lock the quest row
  SELECT * INTO v_quest FROM quests
    WHERE id = p_quest_id AND user_id = p_user_id AND completed = false
    FOR UPDATE;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'quest_not_found_or_completed');
  END IF;

  -- Calculate awards with multiplier
  v_awarded_xp   := CEIL(v_quest.base_xp * p_job_multiplier);
  v_awarded_gold := CEIL(v_quest.base_gold * p_job_multiplier);

  -- Mark quest completed
  UPDATE quests SET
    completed = true,
    completed_at = now(),
    awarded_xp = v_awarded_xp,
    awarded_gold = v_awarded_gold
  WHERE id = p_quest_id;

  -- Update profile
  UPDATE profiles SET
    xp = xp + v_awarded_xp,
    gold = gold + v_awarded_gold,
    level = FLOOR((xp + v_awarded_xp) / 250) + 1,
    rank = CASE
      WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 25 THEN 'S'
      WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 20 THEN 'A'
      WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 15 THEN 'B'
      WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 10 THEN 'C'
      WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 5  THEN 'D'
      ELSE 'E'
    END,
    updated_at = now()
  WHERE user_id = p_user_id
  RETURNING xp, level, rank INTO v_new_xp, v_new_level, v_new_rank;

  RETURN json_build_object(
    'awarded_xp', v_awarded_xp,
    'awarded_gold', v_awarded_gold,
    'new_xp', v_new_xp,
    'new_level', v_new_level,
    'new_rank', v_new_rank
  );
END;
$$;


-- ────────────────────────────────────────────────────────────────────────────
-- SEED DATA — Quest Archetypes
-- ────────────────────────────────────────────────────────────────────────────

INSERT INTO quest_archetypes (name, slug, category_tags, base_xp, base_gold, tier, prompt_template) VALUES
('Supply Run',   'supply_run',   '{"admin","fitness"}',     30, 15, 'common',  'Generate a quick errand-style quest about {focus}. Tone: military logistics briefing. Max 2 sentences.'),
('Data Heist',   'data_heist',   '{"deepwork","technical"}', 50, 25, 'common',  'Generate a deep focus quest about {focus}. Tone: cyberpunk hacker mission briefing. Max 2 sentences.'),
('Bounty Hunt',  'bounty_hunt',  '{"technical","creative"}', 40, 20, 'common',  'Generate a challenging quest about {focus}. Tone: bounty board posting in a dystopian city. Max 2 sentences.'),
('Recon Op',     'recon_op',     '{"creative","drafting"}',  35, 18, 'common',  'Generate an exploration/research quest about {focus}. Tone: intelligence agency briefing. Max 2 sentences.'),
('Dead Drop',    'dead_drop',    '{"admin","deepwork"}',     25, 12, 'common',  'Generate a quick handoff/completion quest about {focus}. Tone: covert spy operation. Max 2 sentences.'),
('System Purge', 'system_purge', '{"fitness","technical"}',  45, 22, 'elite',   'Generate an intense cleansing/reset quest about {focus}. Tone: system administrator purging corrupted data. Max 2 sentences.'),
('The Great Quest', 'great_quest', '{}',                    150, 75, 'boss',    'Generate a climactic boss-tier quest that synthesizes the user''s entire day of completed missions. Tone: final mission briefing before a raid. Max 3 sentences.');


-- ────────────────────────────────────────────────────────────────────────────
-- UPDATED_AT TRIGGER — Auto-update timestamp on profile changes
-- ────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### AI Memory: Context Budget Strategy

The `ai_memory` table is not an infinite chat log. It's a **rolling context window** managed by the application layer:

```
┌───────────────────────────────────────────────────────────────┐
│                    AI MEMORY LIFECYCLE                         │
│                                                               │
│  1. User interacts with AI Warden                             │
│     → New rows: role=user, role=assistant                     │
│                                                               │
│  2. Token count for context_key "warden" exceeds 4000         │
│     → Application calls summarize:                            │
│       a. Read all rows for (user_id, "warden")                │
│       b. Send to AI: "Summarize this conversation history"    │
│       c. DELETE old rows                                      │
│       d. INSERT single row: role=summary, compressed content  │
│                                                               │
│  3. On next AI call, context is assembled as:                 │
│     [system prompt] + [summary rows] + [recent messages]      │
│                                                               │
│  Budget allocation per context_key:                           │
│    warden:     4000 tokens max → summarize at 3500            │
│    interview:  2000 tokens max → one-time, rarely summarized  │
│    quest_log:  1500 tokens max → pattern summary only         │
│                                                               │
│  Total AI context budget per call: ~8000 tokens of memory     │
│  + system prompt (~500) + user message (~200)                 │
└───────────────────────────────────────────────────────────────┘
```

---

## Non-Functional Requirements Summary

| Category | Target | Notes |
|----------|--------|-------|
| **Performance** | LCP < 2.5s, DB queries < 50ms, AI gen < 3s | AI gen shows streaming UI |
| **Availability** | 99.9% (Vercel + Supabase managed) | No self-hosted infra |
| **Scalability** | 1,000 concurrent users | Single Supabase instance sufficient |
| **Security** | RLS on all tables, server-side XP, SSR-only auth cookies | Zero client-side game state authority |
| **Cost** | Supabase free tier + Upstash free tier + Vercel hobby | Scale to paid tiers if user count grows |
| **Reliability** | RPO: 1hr (Supabase daily backups), RTO: <1hr | Rate limiter fails open |

---

## Failure Modes

| Failure | Impact | Mitigation |
|---------|--------|------------|
| Supabase DB down | Full outage (no read/write) | Supabase multi-AZ; user sees "System offline" overlay |
| Upstash Redis down | No rate limiting | Fail open — allow all requests, log warning |
| Gemini API down | No quest flavor generation | Fallback to Claude; if both down, use archetype template text raw |
| Claude API down | No interview probing | Fallback to Gemini; if both down, skip probing (advance interview without AI follow-up) |
| SVG asset 404 | Broken avatar layer | Fallback to `_none` variant per layer; console.warn |
| Scrollama init fails | No scroll-triggered animations | D3 scales still work on raw scrollY; graceful degradation |

---

## Folder Structure

```
limitless.io-v2/
├── public/
│   ├── avatar/                    # SVG layer files
│   │   ├── env/
│   │   ├── clo/
│   │   ├── head/
│   │   ├── eye/
│   │   ├── mou/
│   │   └── wpn/
│   └── sfx/                       # Audio samples (< 200KB total)
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── signup/page.tsx
│   │   │   ├── login/page.tsx
│   │   │   └── callback/route.ts  # OAuth callback
│   │   ├── (onboarding)/
│   │   │   ├── interview/page.tsx
│   │   │   └── avatar/page.tsx
│   │   ├── (game)/
│   │   │   └── dashboard/page.tsx
│   │   ├── api/
│   │   │   ├── ai/route.ts        # Unified AI endpoint with provider router
│   │   │   ├── interview/
│   │   │   │   └── probe/route.ts
│   │   │   └── quests/
│   │   │       ├── generate/route.ts
│   │   │       └── complete/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css             # Night City design tokens
│   ├── components/
│   │   ├── avatar/
│   │   │   ├── AvatarRenderer.tsx
│   │   │   ├── SigilPicker.tsx
│   │   │   ├── AppearancePicker.tsx
│   │   │   └── JobPathPicker.tsx
│   │   ├── dashboard/
│   │   │   ├── ScrollContainer.tsx
│   │   │   ├── SystemHUD.tsx
│   │   │   ├── QuestBoard.tsx
│   │   │   ├── CharacterPanel.tsx
│   │   │   └── WardenChat.tsx
│   │   ├── onboarding/
│   │   │   ├── InterviewScreen.tsx
│   │   │   └── SignUpForm.tsx
│   │   └── ui/
│   │       ├── NeonButton.tsx
│   │       ├── GlitchText.tsx
│   │       └── CyberCard.tsx
│   ├── stores/
│   │   ├── journeyStore.ts        # FSM: SIGNUP → INTERVIEW → AVATAR → READY
│   │   ├── gameStore.ts           # XP, gold, level, rank, quests
│   │   └── audioStore.ts          # SFX toggle, Web Audio manager
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── middleware.ts
│   │   ├── ai/
│   │   │   ├── provider-router.ts  # Model selection per task type
│   │   │   └── prompts.ts          # System prompts, archetype templates
│   │   ├── game/
│   │   │   ├── types.ts
│   │   │   ├── constants.ts
│   │   │   ├── helpers.ts
│   │   │   └── archetypes.ts       # Client-side archetype definitions
│   │   ├── avatar/
│   │   │   ├── dna.ts              # parse/encode Avatar DNA strings
│   │   │   └── layers.ts           # Layer variant registry
│   │   ├── audio/
│   │   │   └── sfx.ts              # Web Audio API manager
│   │   ├── rate-limit/
│   │   │   ├── leaky-bucket.ts     # Redis + Lua script
│   │   │   └── middleware.ts       # API route rate limit wrapper
│   │   └── scroll/
│   │       └── scrollytelling.ts   # D3 + Scrollama setup
│   └── middleware.ts               # Auth guard + journey redirect
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql  # The SQL above
│   └── seed.sql                    # Quest archetypes + avatar layers
├── docs/
│   ├── architecture.md             # This file
│   └── adr/
│       ├── 001-multi-provider-ai.md
│       ├── 002-leaky-bucket-rate-limit.md
│       ├── 003-avatar-dna-encoding.md
│       └── 004-ai-memory-rolling-context.md
└── specs/
    └── v2-core-journey.spec.md     # Feature specification
```
