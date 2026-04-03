---
phase: 08-onboarding-ui-overhaul
plan: "02"
subsystem: avatar-appearance-layers
tags: [avatar, svg, appearance, awakening, quest-cards]
dependency_graph:
  requires: []
  provides: [avatar-appearance-layers, awakening-persistence]
  affects: [Avatar.tsx, AwakeningScreen.tsx, page.tsx, QuestDashboard.tsx, types.ts]
tech_stack:
  added: []
  patterns: [conditional-svg-rendering, optional-prop-passthrough]
key_files:
  created: []
  modified:
    - src/lib/game/types.ts
    - src/app/character/Avatar.tsx
    - src/components/character/CharacterScreen.tsx
    - src/app/page.tsx
    - src/components/quests/QuestDashboard.tsx
decisions:
  - Avatar appearance uses optional prop with default fallback pattern (appearance?.base ?? "default") so CharacterScreen without appearance prop renders identically to before
  - Robe skirt rect placed after leg rects in SVG z-order so it overlays legs correctly
  - Armor shoulder pads use symmetrical x positions (42 left, 114 right) to remain balanced regardless of base width variant
metrics:
  duration: ~10 minutes
  completed: 2026-04-02
  tasks: 5
  files: 5
---

# Phase 08 Plan 02: Avatar Appearance Layers + Awakening Persistence Summary

Avatar appearance choices from the Awakening screen now persist to `save.profile.appearance` and drive visible SVG shape variants in the Avatar component across 3 axes (base body, face, outfit).

## Tasks Completed

| Task | Description | Status |
|------|-------------|--------|
| 1 | Add `appearance` field to `UserProfile` type | Done |
| 2 | Persist Awakening appearance in page.tsx `onComplete` handler | Done |
| 3 | Avatar.tsx renders appearance layer variants (base/face/outfit) | Done |
| 4 | CharacterScreen accepts + passes `appearance` prop to Avatar | Done |
| 5 | Quest card hover lift: `hover:-translate-y-1` -> `hover:-translate-y-2` | Done |

## What Was Built

**types.ts:** `UserProfile` now has `appearance?: { base: string; face: string; outfit: string }` — typed to match the shape emitted by `AwakeningScreen.onComplete`.

**page.tsx (Task 2):** The `AwakeningScreen` `onComplete` handler changed from ignoring `_appearance` to spreading it into the save profile alongside `awakeningDone: true`. This means every new awakening run persists the chosen base/face/outfit to localStorage and Supabase.

**Avatar.tsx (Task 3):** Accepts new optional `appearance` prop. Computes three variant sets:
- `base`: torso x/width and limb width change (slim: torso 58px, heavy: 84px, default: 70px)
- `face`: head circle radius (round: r=26, default: r=22); angular adds two short purple `<line>` eye elements at y=36
- `outfit`: robe changes torso stroke to blue `rgba(68,94,242,0.6)` and adds a skirt rect at y=148; armor brightens torso fill and adds two shoulder pad rects at y=68

All existing geometry (neck, arms, legs, slot anchors) is unchanged. The `appearance` prop is fully optional — absence renders the default humanoid.

**CharacterScreen.tsx (Task 4):** Added `appearance?: { base: string; face: string; outfit: string }` to `CharacterScreenProps`, destructured it, and passed it through to `<Avatar appearance={appearance} ... />`.

**page.tsx (Task 4):** `<CharacterScreen>` render now includes `appearance={save.profile?.appearance}`.

**QuestDashboard.tsx (Task 5):** All 3 instances of `hover:-translate-y-1` (boss, elite, common wrappers) replaced with `hover:-translate-y-2` for a more pronounced card lift on hover.

## Deviations from Plan

None — plan executed exactly as written. SVG variant coordinates follow the implementation notes exactly (e.g. angular eye line positions, robe skirt dimensions, armor shoulder pad positions match the specified values).

## Known Stubs

None. Appearance data flows end-to-end: AwakeningScreen -> save.profile.appearance -> CharacterScreen -> Avatar SVG.

## Self-Check: PASSED

- src/lib/game/types.ts — appearance field present
- src/app/character/Avatar.tsx — appearance prop and all 6 variant branches present
- src/components/character/CharacterScreen.tsx — appearance prop in interface and passed to Avatar
- src/app/page.tsx — onComplete persists appearance; CharacterScreen receives appearance
- src/components/quests/QuestDashboard.tsx — all 3 hover:-translate-y-2 confirmed
- TypeScript: zero errors (tsc --noEmit clean)
- Commit: 297afc2
