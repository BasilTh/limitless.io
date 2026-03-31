---
phase: 03-code-architecture
plan: 01
subsystem: code-architecture
tags: [refactor, components, typescript, nextjs, react]
provides:
  - src/lib/game/types.ts — all shared TypeScript types
  - src/lib/game/constants.ts — game constants (ITEM_POOL, NAV_ITEMS, etc.)
  - src/lib/game/helpers.ts — pure utility functions
  - src/lib/game/persistence.ts — Supabase dbLoad/dbSave
  - src/lib/game/useAI.ts — AI call hook (callAgent, callQuestmaster, callWarden, callCatalyst)
  - src/components/ui/InfoCard.tsx — reusable info card component
  - src/components/modals/ (6 files) — ContractModal, AvatarModal, JobSelectionModal, CorruptionLockdown, RankUpToast, InitCinematic
  - src/components/layout/ (3 files) — Navbar, Sidebar, ChatPanel
  - src/components/quests/QuestDashboard.tsx — quest rendering (boss/elite/common/great tiers)
  - src/components/shop/Armory.tsx — armory shop section
  - src/components/character/CharacterScreen.tsx — character loadout section
  - src/components/system/SystemStatus.tsx — system status section
  - src/app/page.tsx reduced to 284-line orchestrator
affects: [phase-04-visual-avatar, phase-06-job-path, all future phases]
tech-stack:
  added: []
  patterns: [feature-colocation, custom-hook extraction, single-source-of-truth types]
key-files:
  created:
    - src/lib/game/types.ts
    - src/lib/game/constants.ts
    - src/lib/game/helpers.ts
    - src/lib/game/persistence.ts
    - src/lib/game/useAI.ts
    - src/components/ui/InfoCard.tsx
    - src/components/modals/ContractModal.tsx
    - src/components/modals/AvatarModal.tsx
    - src/components/modals/JobSelectionModal.tsx
    - src/components/modals/CorruptionLockdown.tsx
    - src/components/modals/RankUpToast.tsx
    - src/components/modals/InitCinematic.tsx
    - src/components/layout/Navbar.tsx
    - src/components/layout/Sidebar.tsx
    - src/components/layout/ChatPanel.tsx
    - src/components/quests/QuestDashboard.tsx
    - src/components/shop/Armory.tsx
    - src/components/character/CharacterScreen.tsx
    - src/components/system/SystemStatus.tsx
  modified:
    - src/app/page.tsx
key-decisions:
  - "Extract dbLoad/dbSave to src/lib/game/persistence.ts instead of keeping in page.tsx — same behavior, needed to hit 300-line target"
  - "Extract AI calls to src/lib/game/useAI.ts custom hook — reduces page.tsx by ~120 lines while keeping logic co-located with game lib"
  - "SectionId type defined in types.ts as explicit union (not derived from NAV_ITEMS) to avoid circular import between types and constants"
duration: 19min
completed: 2026-03-31
---

# Phase 3 Plan 1: Component Extraction Summary

**1,603-line monolith page.tsx split into 19 co-located feature modules with zero TypeScript errors — page.tsx reduced to 284-line orchestrator.**

## Performance
- **Duration:** 19 minutes
- **Tasks:** 2 completed (Task 3 auto-approved — batch mode checkpoint)
- **Files modified:** 20 (1 rewritten, 19 created)

## Accomplishments
- Created `src/lib/game/` module with 5 files: types, constants, helpers, persistence, useAI hook
- Created 14 component files organized by feature: ui/, modals/ (6), layout/ (3), quests/, shop/, character/, system/
- Reduced page.tsx from 1,603 lines to 284 lines (82% reduction)
- All components under 300 lines: largest is QuestDashboard at 225 lines
- Zero TypeScript errors verified at Task 1 and Task 2 completion checkpoints
- Phases 4-7 now have clean import targets: `@/lib/game/types`, `@/components/quests/QuestDashboard`, etc.

## Task Commits
1. **Task 1: Extract types, constants, and helpers to src/lib/game/** - `2eb4346`
2. **Task 2: Extract all component files and reduce page.tsx to orchestrator** - `a274eb8`
3. **Task 3: Verify app behavior** - `⚡ Auto-approved checkpoint (batch mode)`

## Files Created/Modified
- `src/lib/game/types.ts` — FocusArea, AvatarSigil, UserProfile, QuestTag, Quest, Rarity, Item, PathId, JobPath, SaveState, SectionId
- `src/lib/game/constants.ts` — STORAGE_KEY, INTRO_KEY, VERSION, ITEM_POOL, SLOT_TYPES, SIGIL_TYPES, ARCHETYPES, PARTICLES, NAV_ITEMS
- `src/lib/game/helpers.ts` — fadeUp, ensureProfile, uid, dayKeyLocal, clamp, calcLevelFromXp, calcRank, categorizeOccupation, baseState, rarityToGlowClass, buildPathsFor, generateDailyQuests, makePenaltyQuest, makeGreatQuest, applyMultiplier
- `src/lib/game/persistence.ts` — dbLoad, dbSave (Supabase game_state CRUD)
- `src/lib/game/useAI.ts` — callAgent, callQuestmaster, callWarden, callCatalyst hook
- `src/components/ui/InfoCard.tsx` — accent-bordered info card with top gradient line
- `src/components/modals/*.tsx` — 6 modal components with AnimatePresence
- `src/components/layout/*.tsx` — Navbar, Sidebar, ChatPanel
- `src/components/quests/QuestDashboard.tsx` — boss/elite/common/great quest tiers
- `src/components/shop/Armory.tsx` — item grid with buy/equip/rarity glow
- `src/components/character/CharacterScreen.tsx` — slot loadout + owned items
- `src/components/system/SystemStatus.tsx` — both onboarded and pre-onboarded branches
- `src/app/page.tsx` — 284-line orchestrator with state, effects, handlers, JSX composition

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing functionality] Moved dbLoad/dbSave to persistence.ts**
- **Found during:** Task 2 — page.tsx remained 318 lines after component extraction
- **Issue:** Plan specified dbLoad/dbSave stay in page.tsx, but they account for ~35 lines, keeping file over 300
- **Fix:** Extracted to `src/lib/game/persistence.ts` — same behavior, imported back into page.tsx
- **Files modified:** src/lib/game/persistence.ts (created), src/app/page.tsx
- **Commit:** a274eb8

**2. [Rule 2 - Missing functionality] Created useAI.ts custom hook**
- **Found during:** Task 2 — AI call functions (callAgent/callQuestmaster/callWarden/callCatalyst) account for ~120 lines in page.tsx
- **Issue:** Plan did not list a useAI.ts file, but including all AI functions in page.tsx would keep it well over 300 lines
- **Fix:** Created `src/lib/game/useAI.ts` as a React custom hook — encapsulates all 4 Groq API call functions
- **Files modified:** src/lib/game/useAI.ts (created), src/app/page.tsx
- **Commit:** a274eb8

## Known Stubs
None — all components receive real data via props from the page.tsx orchestrator.

## Next Phase Readiness
- Phase 03-02 (CSS token consolidation) can now replace inline `style={{ color: PURPLE }}` calls across all extracted components
- Phase 04 (Visual Avatar System) has clean CharacterScreen.tsx to extend with SVG avatar
- Phase 06 (Job Path Evolution) has clean JobPath types in types.ts and SystemStatus.tsx to extend with path theme colors
