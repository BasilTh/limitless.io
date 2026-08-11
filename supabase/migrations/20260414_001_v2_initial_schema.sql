-- ============================================================================
--  Limitless.io v2.0 — Database Schema
--  Target:  Supabase (PostgreSQL 15+)
--  Source:  docs/architecture.md §3, ADR-003 (avatar_dna), ADR-004 (ai_memory)
--
--  Apply order:
--    1. Extensions
--    2. Tables (profiles → quest_archetypes → quests → ai_memory → avatar_layers → inventory)
--    3. Indexes
--    4. Row Level Security policies
--    5. Triggers
--    6. RPC functions (complete_quest)
--    7. Seed data (quest archetypes)
--
--  This file is idempotent where possible (IF NOT EXISTS, OR REPLACE). It is
--  suitable for both fresh provisioning and re-runs during early development.
--  Once migrations stabilize, copy this file into supabase/migrations/ with
--  a sequential prefix (e.g. 001_initial_schema.sql).
-- ============================================================================

-- ────────────────────────────────────────────────────────────────────────────
--  0. Extensions
-- ────────────────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ════════════════════════════════════════════════════════════════════════════
--  TABLES
-- ════════════════════════════════════════════════════════════════════════════

-- ────────────────────────────────────────────────────────────────────────────
--  profiles — Core user state, journey progress, game stats
--
--  Lifecycle:
--    - Created by `handle_new_user()` trigger on auth.users INSERT
--    - Mutated during AI Interview (name/occupation/category/focus_areas/archetype)
--    - Mutated during Avatar Creation (avatar_dna/sigil/job_path)
--    - Mutated on quest completion (xp/gold/level/rank) via complete_quest RPC
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Identity (set during AI Interview — Stage 2)
  name            TEXT,
  occupation      TEXT,
  category        TEXT CHECK (category IN ('interior_design','developer','student','generic')),
  focus_areas     TEXT[] NOT NULL DEFAULT '{}',
  archetype       TEXT CHECK (archetype IN ('power','wealth','ascension')),

  -- Avatar (set during Avatar Creation — Stage 3)
  -- Format (ADR-003): "{env}:{clo}:{head}:{eye}:{mou}:{wpn}:{palette}:{sigil}"
  -- Example:          "env_frost:clo_armor:head_hood:eye_visor:mou_mask:wpn_blade:cy:wolf"
  avatar_dna      VARCHAR(100) CHECK (
    avatar_dna IS NULL
    OR avatar_dna ~ '^[a-z_]+:[a-z_]+:[a-z_]+:[a-z_]+:[a-z_]+:[a-z_]+:[a-z]{2}:[a-z]+$'
  ),
  sigil           TEXT CHECK (sigil IN ('blade','wolf','crown')),
  job_path        TEXT,

  -- Game state (mutated only by server-side complete_quest RPC — no client authority)
  xp              INTEGER NOT NULL DEFAULT 0     CHECK (xp   >= 0),
  gold            INTEGER NOT NULL DEFAULT 0     CHECK (gold >= 0),
  level           INTEGER NOT NULL DEFAULT 1     CHECK (level >= 1),
  rank            TEXT    NOT NULL DEFAULT 'E'
                          CHECK (rank IN ('E','D','C','B','A','S')),

  -- Penalty / decay state
  penalty_active  BOOLEAN NOT NULL DEFAULT false,
  failure_days    INTEGER NOT NULL DEFAULT 0 CHECK (failure_days >= 0),
  decay_active    BOOLEAN NOT NULL DEFAULT false,
  rusted          BOOLEAN NOT NULL DEFAULT false,

  -- Journey state flags (derive JourneyStage; see src/stores/journeyStore.ts)
  interview_complete  BOOLEAN NOT NULL DEFAULT false,
  avatar_complete     BOOLEAN NOT NULL DEFAULT false,
  onboarding_complete BOOLEAN NOT NULL DEFAULT false,

  -- Preferences
  sound_enabled   BOOLEAN NOT NULL DEFAULT true,

  -- Day tracking (ISO date, e.g. "2026-04-09") — drives daily quest regeneration
  last_day_key    TEXT,

  -- Timestamps
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Focus area cardinality — spec limits users to 3 selections (FR-INTERVIEW-002)
  CONSTRAINT profiles_focus_areas_max CHECK (array_length(focus_areas, 1) IS NULL OR array_length(focus_areas, 1) <= 3)
);

CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);


-- ────────────────────────────────────────────────────────────────────────────
--  quest_archetypes — Handcrafted mission templates (seeded, admin-only writes)
--
--  The 6 common + 1 boss archetype are the deterministic backbone of quest
--  generation. The AI layer (ADR-001) only produces title + flavor around
--  these templates. New archetypes should be added via migration.
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.quest_archetypes (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             TEXT NOT NULL UNIQUE,
  slug             TEXT NOT NULL UNIQUE,
  category_tags    TEXT[] NOT NULL,
  base_xp          INTEGER NOT NULL CHECK (base_xp   >= 0),
  base_gold        INTEGER NOT NULL CHECK (base_gold >= 0),
  tier             TEXT NOT NULL DEFAULT 'common'
                        CHECK (tier IN ('common','elite','boss')),
  prompt_template  TEXT NOT NULL,
  active           BOOLEAN NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- ────────────────────────────────────────────────────────────────────────────
--  quests — Daily generated quests per user
--
--  A fresh batch of 6 common quests is generated each day_key by
--  /api/quests/generate. The optional boss quest is unlocked client-side
--  once all 6 dailies are completed (FR-QUEST-004).
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.quests (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id)      ON DELETE CASCADE,
  archetype_id    UUID NOT NULL REFERENCES public.quest_archetypes(id) ON DELETE RESTRICT,

  day_key         TEXT NOT NULL,
  title           TEXT NOT NULL,
  flavor          TEXT,
  tag             TEXT NOT NULL,
  tier            TEXT NOT NULL DEFAULT 'common'
                       CHECK (tier IN ('common','elite','boss')),

  base_xp         INTEGER NOT NULL CHECK (base_xp   >= 0),
  base_gold       INTEGER NOT NULL CHECK (base_gold >= 0),

  -- NULL until complete_quest() awards them (server-side authority, spec §Security)
  awarded_xp      INTEGER CHECK (awarded_xp   IS NULL OR awarded_xp   >= 0),
  awarded_gold    INTEGER CHECK (awarded_gold IS NULL OR awarded_gold >= 0),

  completed       BOOLEAN NOT NULL DEFAULT false,
  completed_at    TIMESTAMPTZ,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- A completed quest must have a timestamp and awarded values
  CONSTRAINT quests_completion_coherence CHECK (
    (completed = false AND completed_at IS NULL AND awarded_xp IS NULL AND awarded_gold IS NULL)
    OR
    (completed = true  AND completed_at IS NOT NULL AND awarded_xp IS NOT NULL AND awarded_gold IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_quests_user_day       ON public.quests(user_id, day_key);
CREATE INDEX IF NOT EXISTS idx_quests_user_completed ON public.quests(user_id, completed, day_key);


-- ────────────────────────────────────────────────────────────────────────────
--  ai_memory — Persistent AI Warden context (rolling window; ADR-004)
--
--  NOT an infinite chat log. The application layer summarizes and prunes
--  per context_key when token_count exceeds the budget. On every AI call,
--  context is assembled as:
--      [system prompt] + [summary rows] + [recent user/assistant rows]
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.ai_memory (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  context_key     TEXT NOT NULL
                       CHECK (context_key IN ('warden','interview','quest_log')),
  role            TEXT NOT NULL
                       CHECK (role IN ('system','assistant','user','summary')),
  content         TEXT NOT NULL,
  token_count     INTEGER NOT NULL DEFAULT 0 CHECK (token_count >= 0),

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ordered fetch for prompt assembly — user + stream + chronology
CREATE INDEX IF NOT EXISTS idx_ai_memory_user_ctx
  ON public.ai_memory(user_id, context_key, created_at);


-- ────────────────────────────────────────────────────────────────────────────
--  avatar_layers — Registry of available SVG layer variants
--
--  Read-only to clients; writes happen only via migrations. Used by the
--  AppearancePicker to enumerate unlocked variants per slot (unlock_condition
--  can gate high-tier cosmetics behind level/rank).
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.avatar_layers (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  layer_type       TEXT NOT NULL
                        CHECK (layer_type IN ('env','clo','head','eye','mou','wpn')),
  variant_id       TEXT NOT NULL UNIQUE,
  svg_path         TEXT NOT NULL,
  display_name     TEXT NOT NULL,

  unlock_condition JSONB,
  sort_order       INTEGER NOT NULL DEFAULT 0,

  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_avatar_layers_type
  ON public.avatar_layers(layer_type, sort_order);


-- ────────────────────────────────────────────────────────────────────────────
--  inventory — User-owned items (future: Armory / Shop)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.inventory (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id         TEXT NOT NULL,
  slot            TEXT NOT NULL
                       CHECK (slot IN ('weapon','armor','trinket')),
  equipped        BOOLEAN NOT NULL DEFAULT false,
  acquired_at     TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (user_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_inventory_user
  ON public.inventory(user_id, equipped);


-- ════════════════════════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY
--
--  Policies are split by operation (SELECT / INSERT / UPDATE / DELETE)
--  rather than `FOR ALL`. This is the production-safe pattern because:
--    - Intent is readable in policy names (profiles_select_own vs _update_own)
--    - It's trivial to tighten a single operation later without dropping a
--      broad policy first
--    - Supabase dashboard displays them grouped by operation
--
--  The `complete_quest` RPC is SECURITY DEFINER and bypasses RLS — its own
--  body re-verifies `auth.uid() = p_user_id` (see RPC section below).
-- ════════════════════════════════════════════════════════════════════════════

ALTER TABLE public.profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quests           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_memory        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quest_archetypes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.avatar_layers    ENABLE ROW LEVEL SECURITY;

-- ── profiles ───────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;

CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id)
             WITH CHECK (auth.uid() = user_id);

-- Intentionally no DELETE policy — profile rows follow the auth user lifecycle
-- via ON DELETE CASCADE from auth.users.

-- ── quests ─────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS quests_select_own ON public.quests;
DROP POLICY IF EXISTS quests_insert_own ON public.quests;
DROP POLICY IF EXISTS quests_update_own ON public.quests;
DROP POLICY IF EXISTS quests_delete_own ON public.quests;

CREATE POLICY quests_select_own ON public.quests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY quests_insert_own ON public.quests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY quests_update_own ON public.quests
  FOR UPDATE USING (auth.uid() = user_id)
             WITH CHECK (auth.uid() = user_id);

CREATE POLICY quests_delete_own ON public.quests
  FOR DELETE USING (auth.uid() = user_id);

-- ── ai_memory ──────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS ai_memory_select_own ON public.ai_memory;
DROP POLICY IF EXISTS ai_memory_insert_own ON public.ai_memory;
DROP POLICY IF EXISTS ai_memory_delete_own ON public.ai_memory;

CREATE POLICY ai_memory_select_own ON public.ai_memory
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY ai_memory_insert_own ON public.ai_memory
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY ai_memory_delete_own ON public.ai_memory
  FOR DELETE USING (auth.uid() = user_id);

-- Summarization path: delete old rows, insert one summary row. No UPDATE
-- policy because memory entries are immutable once written.

-- ── inventory ──────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_select_own ON public.inventory;
DROP POLICY IF EXISTS inventory_insert_own ON public.inventory;
DROP POLICY IF EXISTS inventory_update_own ON public.inventory;

CREATE POLICY inventory_select_own ON public.inventory
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY inventory_insert_own ON public.inventory
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY inventory_update_own ON public.inventory
  FOR UPDATE USING (auth.uid() = user_id)
             WITH CHECK (auth.uid() = user_id);

-- ── quest_archetypes (read-only for authenticated users) ───────────────────
DROP POLICY IF EXISTS quest_archetypes_read ON public.quest_archetypes;

CREATE POLICY quest_archetypes_read ON public.quest_archetypes
  FOR SELECT USING (auth.role() = 'authenticated');

-- ── avatar_layers (read-only for authenticated users) ─────────────────────
DROP POLICY IF EXISTS avatar_layers_read ON public.avatar_layers;

CREATE POLICY avatar_layers_read ON public.avatar_layers
  FOR SELECT USING (auth.role() = 'authenticated');


-- ════════════════════════════════════════════════════════════════════════════
--  TRIGGERS
-- ════════════════════════════════════════════════════════════════════════════

-- ── updated_at maintenance ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ── Auto-bootstrap a profile row when a Supabase Auth user is created ──────
--
-- Without this trigger, the first query after sign-up would hit an empty
-- profiles table and the journey FSM would stall. SECURITY DEFINER is
-- required because the trigger runs in the auth schema's privilege context.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ════════════════════════════════════════════════════════════════════════════
--  RPC FUNCTIONS
-- ════════════════════════════════════════════════════════════════════════════

-- ── complete_quest ─────────────────────────────────────────────────────────
--
-- Single source of truth for XP/Gold/Level/Rank progression. Client code
-- never mutates these columns directly — it calls this RPC which:
--   1. Locks the quest row (FOR UPDATE) to prevent double-awarding
--   2. Verifies the caller owns the quest (defense in depth vs. RLS bypass)
--   3. Computes awarded XP/gold with the job path multiplier
--   4. Atomically updates quest + profile + recomputes level/rank
--   5. Returns the new totals for client-side UI sync
--
-- Level formula:  floor(xp / 250) + 1
-- Rank thresholds by level: E<5, D<10, C<15, B<20, A<25, S≥25
CREATE OR REPLACE FUNCTION public.complete_quest(
  p_quest_id        UUID,
  p_user_id         UUID,
  p_job_multiplier  NUMERIC DEFAULT 1.0
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quest          public.quests%ROWTYPE;
  v_awarded_xp     INTEGER;
  v_awarded_gold   INTEGER;
  v_total_xp       INTEGER;
  v_new_level      INTEGER;
  v_new_rank       TEXT;
BEGIN
  -- Defense in depth: even though RLS gates direct table access, this RPC
  -- is SECURITY DEFINER and must re-verify the caller. Anon calls fail loudly.
  IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
    RETURN json_build_object('error', 'unauthorized');
  END IF;

  IF p_job_multiplier < 0 OR p_job_multiplier > 5 THEN
    RETURN json_build_object('error', 'invalid_multiplier');
  END IF;

  -- Lock the quest row to serialize concurrent completion attempts
  SELECT * INTO v_quest
  FROM public.quests
  WHERE id = p_quest_id
    AND user_id = p_user_id
    AND completed = false
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'quest_not_found_or_completed');
  END IF;

  v_awarded_xp   := CEIL(v_quest.base_xp   * p_job_multiplier);
  v_awarded_gold := CEIL(v_quest.base_gold * p_job_multiplier);

  -- Mark quest completed (coherence CHECK passes because all four cols set)
  UPDATE public.quests
     SET completed    = true,
         completed_at = now(),
         awarded_xp   = v_awarded_xp,
         awarded_gold = v_awarded_gold
   WHERE id = p_quest_id;

  -- Update profile atomically and compute derived level/rank
  UPDATE public.profiles
     SET xp    = xp   + v_awarded_xp,
         gold  = gold + v_awarded_gold,
         level = FLOOR((xp + v_awarded_xp) / 250) + 1,
         rank  = CASE
           WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 25 THEN 'S'
           WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 20 THEN 'A'
           WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 15 THEN 'B'
           WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >= 10 THEN 'C'
           WHEN FLOOR((xp + v_awarded_xp) / 250) + 1 >=  5 THEN 'D'
           ELSE 'E'
         END,
         updated_at = now()
   WHERE user_id = p_user_id
   RETURNING xp, level, rank INTO v_total_xp, v_new_level, v_new_rank;

  RETURN json_build_object(
    'awarded_xp',   v_awarded_xp,
    'awarded_gold', v_awarded_gold,
    'new_xp',       v_total_xp,
    'new_level',    v_new_level,
    'new_rank',     v_new_rank
  );
END;
$$;

-- Expose the RPC to authenticated clients only
REVOKE ALL ON FUNCTION public.complete_quest(UUID, UUID, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_quest(UUID, UUID, NUMERIC) TO authenticated;


-- ════════════════════════════════════════════════════════════════════════════
--  SEED DATA — Quest Archetypes
--
--  The 6 common + 1 boss archetypes from spec §FR-AI-002. Idempotent via
--  ON CONFLICT DO NOTHING on the unique slug column — safe to re-run.
-- ════════════════════════════════════════════════════════════════════════════

INSERT INTO public.quest_archetypes (name, slug, category_tags, base_xp, base_gold, tier, prompt_template)
VALUES
  ('Supply Run',     'supply_run',   ARRAY['admin','fitness'],       30, 15, 'common',
   'Generate a quick errand-style quest about {focus}. Tone: military logistics briefing. Max 2 sentences.'),
  ('Data Heist',     'data_heist',   ARRAY['deepwork','technical'],  50, 25, 'common',
   'Generate a deep focus quest about {focus}. Tone: cyberpunk hacker mission briefing. Max 2 sentences.'),
  ('Bounty Hunt',    'bounty_hunt',  ARRAY['technical','creative'],  40, 20, 'common',
   'Generate a challenging quest about {focus}. Tone: bounty board posting in a dystopian city. Max 2 sentences.'),
  ('Recon Op',       'recon_op',     ARRAY['creative','drafting'],   35, 18, 'common',
   'Generate an exploration/research quest about {focus}. Tone: intelligence agency briefing. Max 2 sentences.'),
  ('Dead Drop',      'dead_drop',    ARRAY['admin','deepwork'],      25, 12, 'common',
   'Generate a quick handoff/completion quest about {focus}. Tone: covert spy operation. Max 2 sentences.'),
  ('System Purge',   'system_purge', ARRAY['fitness','technical'],   45, 22, 'elite',
   'Generate an intense cleansing/reset quest about {focus}. Tone: system administrator purging corrupted data. Max 2 sentences.'),
  ('The Great Quest','great_quest',  ARRAY[]::TEXT[],               150, 75, 'boss',
   'Generate a climactic boss-tier quest that synthesizes the user''s entire day of completed missions. Tone: final mission briefing before a raid. Max 3 sentences.')
ON CONFLICT (slug) DO NOTHING;
