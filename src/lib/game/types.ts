/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  Limitless.io v2.0 — Core Domain Types
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Single source of truth for the game domain. Every module (stores, API
 *  routes, components, Supabase queries) imports from this file to stay in
 *  lockstep with the spec and the database schema.
 *
 *  Alignment:
 *   - specs/v2-core-journey.spec.md           (FSM, features, FR/AC)
 *   - docs/architecture.md                    (schema, avatar layers, D3)
 *   - docs/adr/001-multi-provider-ai.md       (AI task types, providers)
 *   - docs/adr/002-leaky-bucket-rate-limit.md (rate limit bucket names)
 *   - docs/adr/003-avatar-dna-encoding.md     (DNA string format)
 *   - docs/adr/004-ai-memory-rolling-context.md (context keys, roles, budgets)
 *
 *  Conventions:
 *   - Branded types isolate IDs so a QuestId can never be passed where a
 *     UserId is expected (nominal typing over structural).
 *   - Literal string unions mirror Postgres CHECK constraints one-for-one.
 *   - Row shapes (suffix `Row`) match the database column names exactly
 *     (snake_case). Domain shapes use camelCase.
 *   - Nothing in this file imports runtime values — types only.
 * ═══════════════════════════════════════════════════════════════════════════
 */

// ──────────────────────────────────────────────────────────────────────────
//  1. Branded primitives (nominal IDs)
// ──────────────────────────────────────────────────────────────────────────

declare const __brand: unique symbol;
type Brand<T, B> = T & { readonly [__brand]: B };

/** Supabase `auth.users.id` — the canonical identity across every table. */
export type UserId = Brand<string, "UserId">;

/** `profiles.id` — distinct from `user_id`. */
export type ProfileId = Brand<string, "ProfileId">;

/** `quests.id`. */
export type QuestId = Brand<string, "QuestId">;

/** `quest_archetypes.id`. */
export type ArchetypeId = Brand<string, "ArchetypeId">;

/** `ai_memory.id`. */
export type AiMemoryId = Brand<string, "AiMemoryId">;

/** `inventory.id`. */
export type InventoryId = Brand<string, "InventoryId">;

/** `avatar_layers.id`. */
export type AvatarLayerId = Brand<string, "AvatarLayerId">;

/**
 * `profiles.last_day_key` / `quests.day_key` — ISO date `YYYY-MM-DD`.
 * Branded so callers cannot accidentally pass a timestamp or locale-formatted
 * string where a calendar day is expected.
 */
export type DayKey = Brand<string, "DayKey">;

/** Estimated (not exact) token count for AI context budgeting — see ADR-004. */
export type TokenCount = Brand<number, "TokenCount">;

// ──────────────────────────────────────────────────────────────────────────
//  2. Journey State Machine (spec §State Machine, journeyStore.ts)
// ──────────────────────────────────────────────────────────────────────────

/** Four discrete stages. Order: SIGNUP → AI_INTERVIEW → AVATAR_CREATE → READY. */
export type JourneyStage =
  | "SIGNUP"
  | "AI_INTERVIEW"
  | "AVATAR_CREATE"
  | "READY";

/** Transition triggers. The FSM only advances on one of these events. */
export type JourneyEvent =
  | "AUTH_SUCCESS"
  | "INTERVIEW_DONE"
  | "AVATAR_SAVED";

/**
 * Hydration input for `journeyStore.hydrate()` — a slim projection of the
 * profile row, only the boolean flags needed to derive stage.
 */
export interface JourneyHydrationProfile {
  interview_complete: boolean;
  avatar_complete: boolean;
  onboarding_complete: boolean;
}

// ──────────────────────────────────────────────────────────────────────────
//  3. Interview Domain (spec §Stage 2, FR-INTERVIEW-001..005)
// ──────────────────────────────────────────────────────────────────────────

/**
 * Occupation category — drives Job Path options and quest tag generation.
 * Mirrors Postgres CHECK constraint on `profiles.category`.
 */
export type OccupationCategory =
  | "interior_design"
  | "developer"
  | "student"
  | "generic";

/**
 * Player archetype — drives aesthetic palette and narrative tone.
 * Mirrors CHECK constraint on `profiles.archetype`.
 */
export type Archetype = "power" | "wealth" | "ascension";

/**
 * Focus area tags used to match quests to archetypes (see `quest_archetypes.category_tags`).
 * Not stored as a DB enum — these are free-form strings the user selects
 * (max 3) but this union documents the canonical set the quest engine expects.
 */
export type FocusArea =
  | "deepwork"
  | "technical"
  | "creative"
  | "fitness"
  | "admin"
  | "drafting"
  | "reading";

/** Finalized interview payload persisted on `INTERVIEW_DONE`. */
export interface InterviewAnswers {
  name: string;
  occupation: string;
  category: OccupationCategory;
  focusAreas: readonly FocusArea[];
  archetype: Archetype;
}

/** Partial-save shape during the interview (FR-INTERVIEW-005 — crash-resumable). */
export type PartialInterviewAnswers = Partial<InterviewAnswers>;

// ──────────────────────────────────────────────────────────────────────────
//  4. Avatar DNA — 6-layer SVG system (ADR-003, architecture.md §1)
// ──────────────────────────────────────────────────────────────────────────

/**
 * Variant IDs per layer. These strings double as file identifiers:
 *   public/avatar/{layer}/{variant}.svg
 * Adding a new variant requires updating this union AND seeding `avatar_layers`.
 */
export type EnvironmentVariant =
  | "env_void"
  | "env_flame"
  | "env_frost"
  | "env_grid";

export type ClothesVariant =
  | "clo_robe"
  | "clo_armor"
  | "clo_jacket"
  | "clo_vest"
  | "clo_bare";

export type HeadVariant =
  | "head_mohawk"
  | "head_hood"
  | "head_helmet"
  | "head_buzz"
  | "head_long";

export type EyeVariant =
  | "eye_sharp"
  | "eye_visor"
  | "eye_scar"
  | "eye_glow";

export type MouthVariant =
  | "mou_neutral"
  | "mou_smirk"
  | "mou_mask";

export type WeaponVariant =
  | "wpn_blade"
  | "wpn_staff"
  | "wpn_pistol"
  | "wpn_none";

/**
 * Palette key — drives CSS custom properties on the `.avatar-frame` container.
 * Matches `data-palette` attribute selectors in globals.css.
 */
export type AvatarPalette = "cy" | "mg" | "gd" | "rd";

/** Sigil — set during Stage 3 before appearance layers are chosen. */
export type Sigil = "blade" | "wolf" | "crown";

/** Ordered tuple of all 6 layer slot identifiers (z-order: bottom → top). */
export const AVATAR_LAYER_SLOTS = [
  "env",
  "clo",
  "head",
  "eye",
  "mou",
  "wpn",
] as const;

/** One of the 6 layer slot identifiers. */
export type AvatarLayerSlot = (typeof AVATAR_LAYER_SLOTS)[number];

/**
 * Parsed, typed Avatar DNA. The canonical string form lives in
 * `profiles.avatar_dna` (VARCHAR(100)); parse/encode helpers live in
 * `src/lib/avatar/dna.ts`.
 *
 * String format (ADR-003):
 *   {env}:{clo}:{head}:{eye}:{mou}:{wpn}:{palette}:{sigil}
 */
export interface AvatarDNA {
  env: EnvironmentVariant;
  clo: ClothesVariant;
  head: HeadVariant;
  eye: EyeVariant;
  mou: MouthVariant;
  wpn: WeaponVariant;
  palette: AvatarPalette;
  sigil: Sigil;
}

/**
 * Branded DNA string — once validated by the parser, the raw string carries
 * a compile-time guarantee it conforms to the 8-segment format.
 */
export type AvatarDNAString = Brand<string, "AvatarDNAString">;

// ──────────────────────────────────────────────────────────────────────────
//  5. Game progression — XP, Level, Rank (spec FR-QUEST-003, AC-007)
// ──────────────────────────────────────────────────────────────────────────

/** Hunter rank — derived from level on the server via `complete_quest` RPC. */
export type Rank = "E" | "D" | "C" | "B" | "A" | "S";

/**
 * Job Path — selected at the end of Avatar Creation. Drives XP multiplier
 * applied inside `complete_quest()`. Not enumerated in the DB (free text column),
 * but the client-side registry lives in `src/lib/game/constants.ts`.
 */
export interface JobPath {
  id: string;
  name: string;
  vibe: string;
  /** Applied to `base_xp` on quest completion. 1.0 = no bonus. */
  xpMultiplier: number;
  /** Which category of occupations this path is offered to. */
  category: OccupationCategory;
}

/** Decay / penalty flags — mirrors boolean columns on `profiles`. */
export interface PenaltyState {
  penaltyActive: boolean;
  failureDays: number;
  decayActive: boolean;
  rusted: boolean;
}

// ──────────────────────────────────────────────────────────────────────────
//  6. Quest Model — Hybrid (Archetype template + AI flavor)
//     spec FR-QUEST-001, FR-AI-002, D-02
// ──────────────────────────────────────────────────────────────────────────

/** Rarity tier — mirrors CHECK constraint on `quests.tier` and `quest_archetypes.tier`. */
export type QuestTier = "common" | "elite" | "boss";

/**
 * Handcrafted mission template — the backbone of quest generation.
 * These rows live in `quest_archetypes` and are seeded at migration time.
 * They are never user-created. See spec §FR-AI-002 for the locked list.
 */
export interface QuestArchetype {
  id: ArchetypeId;
  name: string;        // "Supply Run", "Data Heist", ...
  slug: string;        // "supply_run", "data_heist", ...
  categoryTags: readonly FocusArea[];
  baseXp: number;
  baseGold: number;
  tier: QuestTier;
  /** Prompt template with `{placeholders}` resolved per-user at generation time. */
  promptTemplate: string;
  active: boolean;
}

/**
 * A single generated quest. Created by `/api/quests/generate` as a hybrid of:
 *   (1) an Archetype template (deterministic baseline), plus
 *   (2) an AI-generated title + flavor text scoped to the user's focus areas.
 *
 * Awards are NULL until completion — they're computed server-side inside
 * the `complete_quest()` Postgres function (no client-side authority).
 */
export interface Quest {
  id: QuestId;
  userId: UserId;
  archetypeId: ArchetypeId;

  dayKey: DayKey;
  title: string;       // AI-generated
  flavor: string | null; // AI-generated narrative; null on fallback path
  tag: FocusArea;
  tier: QuestTier;

  baseXp: number;
  baseGold: number;

  /** Populated by `complete_quest()` — base × job path multiplier, rounded up. */
  awardedXp: number | null;
  awardedGold: number | null;

  completed: boolean;
  completedAt: string | null; // ISO-8601 timestamptz
  createdAt: string;
}

/** Return shape of the `complete_quest` RPC — used by client stores post-completion. */
export interface CompleteQuestResult {
  awarded_xp: number;
  awarded_gold: number;
  new_xp: number;
  new_level: number;
  new_rank: Rank;
}

/** Error envelope returned by `complete_quest` when the quest cannot be completed. */
export interface CompleteQuestError {
  error: "quest_not_found_or_completed";
}

// ──────────────────────────────────────────────────────────────────────────
//  7. AI Layer — provider routing, memory streams, rate limits
//     ADR-001, ADR-002, ADR-004
// ──────────────────────────────────────────────────────────────────────────

/** AI task types — drives provider selection in `ai/provider-router.ts` (ADR-001). */
export type AiTaskType =
  | "quest_flavor"      // → Gemini primary, Claude fallback
  | "interview_probe"   // → Claude primary, Gemini fallback
  | "warden_chat"       // → Claude primary, Gemini fallback
  | "summarize";        // → same provider as the stream being summarized (ADR-004)

/** Supported provider identifiers. */
export type AiProvider = "gemini" | "claude";

/** Memory stream keys — mirrors CHECK constraint on `ai_memory.context_key`. */
export type AiContextKey = "warden" | "interview" | "quest_log";

/** Memory row roles — mirrors CHECK constraint on `ai_memory.role`. */
export type AiMemoryRole = "system" | "assistant" | "user" | "summary";

/** A single row in the rolling context window (ADR-004). */
export interface AiMemoryEntry {
  id: AiMemoryId;
  userId: UserId;
  contextKey: AiContextKey;
  role: AiMemoryRole;
  content: string;
  tokenCount: TokenCount;
  createdAt: string;
}

/** Per-stream token budget — ADR-004 §Decision table. */
export interface AiContextBudget {
  maxTokens: number;       // Hard ceiling
  summarizeAt: number;     // Soft trigger for summarization
}

/**
 * Rate limit bucket identifiers — one per endpoint. Must match the keys in
 * `src/lib/rate-limit/leaky-bucket.ts` CONFIGS (ADR-002 §Rate Limit Configurations).
 */
export type RateLimitBucket =
  | "interview_probe"
  | "quest_generate"
  | "ai_general";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

// ──────────────────────────────────────────────────────────────────────────
//  8. Database Row shapes — snake_case, mirror Postgres exactly
// ──────────────────────────────────────────────────────────────────────────
//
//  These are the shapes returned by `@supabase/supabase-js` queries. Any
//  time you hand a row across the application boundary, convert to the
//  camelCase domain shape above. This keeps the DB contract and the domain
//  vocabulary independently evolvable.
//
// ──────────────────────────────────────────────────────────────────────────

export interface ProfileRow {
  id: string;
  user_id: string;

  // Identity
  name: string | null;
  occupation: string | null;
  category: OccupationCategory | null;
  focus_areas: string[];
  archetype: Archetype | null;

  // Avatar
  avatar_dna: string | null;
  sigil: Sigil | null;
  job_path: string | null;

  // Game state
  xp: number;
  gold: number;
  level: number;
  rank: Rank;

  // Penalty
  penalty_active: boolean;
  failure_days: number;
  decay_active: boolean;
  rusted: boolean;

  // Journey flags
  interview_complete: boolean;
  avatar_complete: boolean;
  onboarding_complete: boolean;

  // Preferences
  sound_enabled: boolean;

  // Timestamps
  last_day_key: string | null;
  created_at: string;
  updated_at: string;
}

export interface QuestRow {
  id: string;
  user_id: string;
  archetype_id: string;
  day_key: string;
  title: string;
  flavor: string | null;
  tag: string;
  tier: QuestTier;
  base_xp: number;
  base_gold: number;
  awarded_xp: number | null;
  awarded_gold: number | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
}

export interface QuestArchetypeRow {
  id: string;
  name: string;
  slug: string;
  category_tags: string[];
  base_xp: number;
  base_gold: number;
  tier: QuestTier;
  prompt_template: string;
  active: boolean;
  created_at: string;
}

export interface AiMemoryRow {
  id: string;
  user_id: string;
  context_key: AiContextKey;
  role: AiMemoryRole;
  content: string;
  token_count: number;
  created_at: string;
}

export interface AvatarLayerRow {
  id: string;
  layer_type: AvatarLayerSlot;
  variant_id: string;
  svg_path: string;
  display_name: string;
  unlock_condition: Record<string, unknown> | null;
  sort_order: number;
  created_at: string;
}

export interface InventoryRow {
  id: string;
  user_id: string;
  item_id: string;
  slot: "weapon" | "armor" | "trinket";
  equipped: boolean;
  acquired_at: string;
}

// ──────────────────────────────────────────────────────────────────────────
//  9. Supabase typed schema — consumed by the generic `SupabaseClient<Database>`
// ──────────────────────────────────────────────────────────────────────────

/**
 * Minimal hand-rolled Database type so `createBrowserClient<Database>()` gets
 * column-level type safety without waiting on `supabase gen types`. When the
 * schema stabilizes, regenerate this block from the live DB.
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Omit<ProfileRow, "id" | "created_at" | "updated_at"> &
          Partial<Pick<ProfileRow, "id" | "created_at" | "updated_at">>;
        Update: Partial<Omit<ProfileRow, "id" | "user_id" | "created_at">>;
      };
      quests: {
        Row: QuestRow;
        Insert: Omit<QuestRow, "id" | "created_at"> &
          Partial<Pick<QuestRow, "id" | "created_at">>;
        Update: Partial<Omit<QuestRow, "id" | "user_id" | "created_at">>;
      };
      quest_archetypes: {
        Row: QuestArchetypeRow;
        Insert: Omit<QuestArchetypeRow, "id" | "created_at"> &
          Partial<Pick<QuestArchetypeRow, "id" | "created_at">>;
        Update: Partial<Omit<QuestArchetypeRow, "id" | "created_at">>;
      };
      ai_memory: {
        Row: AiMemoryRow;
        Insert: Omit<AiMemoryRow, "id" | "created_at"> &
          Partial<Pick<AiMemoryRow, "id" | "created_at">>;
        Update: Partial<Omit<AiMemoryRow, "id" | "user_id" | "created_at">>;
      };
      avatar_layers: {
        Row: AvatarLayerRow;
        Insert: Omit<AvatarLayerRow, "id" | "created_at"> &
          Partial<Pick<AvatarLayerRow, "id" | "created_at">>;
        Update: Partial<Omit<AvatarLayerRow, "id" | "created_at">>;
      };
      inventory: {
        Row: InventoryRow;
        Insert: Omit<InventoryRow, "id" | "acquired_at"> &
          Partial<Pick<InventoryRow, "id" | "acquired_at">>;
        Update: Partial<Omit<InventoryRow, "id" | "user_id" | "acquired_at">>;
      };
    };
    Functions: {
      complete_quest: {
        Args: {
          p_quest_id: string;
          p_user_id: string;
          p_job_multiplier?: number;
        };
        Returns: CompleteQuestResult | CompleteQuestError;
      };
    };
  };
}
