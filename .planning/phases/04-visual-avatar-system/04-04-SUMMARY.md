---
phase: 04-visual-avatar-system
plan: "04"
subsystem: onboarding-modals
tags: [onboarding, cinematic, modals, ux, glassmorphism]
dependency_graph:
  requires: [04-03]
  provides: [cinematic-onboarding-flow, awakening-screen]
  affects: [page.tsx, ContractModal, AvatarModal, UserProfile]
tech_stack:
  added: []
  patterns: [full-screen-gate, glassmorphism-panel, neon-button, radial-glow]
key_files:
  created:
    - src/components/modals/AwakeningScreen.tsx
  modified:
    - src/components/modals/ContractModal.tsx
    - src/components/modals/AvatarModal.tsx
    - src/app/page.tsx
    - src/lib/game/types.ts
decisions:
  - "Full-screen fixed inset-0 gate pattern used for all onboarding modals — ensures dashboard is never visible during onboarding"
  - "awakeningDone added as optional boolean to UserProfile — backward-compatible with existing saves"
  - "Dashboard gated with both !showInitScreen && introStage === 'done' — dual condition prevents any dashboard bleed-through"
  - "AwakeningScreen defaults to first option in each row — no blocked state, user can always complete"
metrics:
  duration_minutes: 5
  completed_date: "2026-04-01"
  tasks_completed: 4
  files_changed: 5
---

# Phase 04 Plan 04: Cinematic Onboarding Overhaul Summary

**One-liner:** Full-screen cinematic onboarding gates (ContractModal/AvatarModal overhauled + new AwakeningScreen step 4) with glassmorphism panels, radial purple glows, and neon button styling.

## What Was Built

The entire onboarding flow was elevated from small popup modals to full-screen cinematic gates matching the Solo Leveling aesthetic. A new fourth step "The Awakening" was inserted between the AI interview and dashboard unlock.

### Onboarding Flow (after)

1. **The Contract** — ContractModal, full-screen, radial glow, "ACCEPT YOUR CALLING", neon buttons
2. **Identity Selection** — AvatarModal, full-screen, sigil cards (BLADE/WOLF/CROWN) with selected glow states, terminal input
3. **System Interview** — existing AI chat (unchanged)
4. **The Awakening** — AwakeningScreen (new), base form / face type / outfit selection, Avatar preview, "AWAKEN — ENTER THE SYSTEM"
5. **Dashboard** — only unlocks when `introStage === "done"` (all 4 steps complete)

### Key Changes Per File

**ContractModal.tsx** — Rewrote from `sl-overlay` popup to `fixed inset-0 z-50` full-screen gate with: radial purple glow div, "THE SYSTEM" label, "ACCEPT YOUR CALLING" H1, monospace system notification body text, neon YES/DECLINE buttons.

**AvatarModal.tsx** — Rewrote from `sl-overlay` popup to `fixed inset-0 z-50` full-screen gate with: `// IDENTITY PROTOCOL` header, terminal-style hunter name input with focus glow, 3-column sigil card grid (BLADE/WOLF/CROWN with icon + label + sub-descriptor), neon CONFIRM button.

**AwakeningScreen.tsx** — New component. Three selection row groups (Base Form, Face Type, Outfit) with toggle-style buttons, embedded Avatar preview, neon complete button, same entrance animation pattern.

**page.tsx** — Added AwakeningScreen import, inserted `awakeningDone` check into introStage logic, added AwakeningScreen render after AvatarModal, updated dashboard gate from `!showInitScreen` to `!showInitScreen && introStage === "done"`.

**types.ts** — Added `awakeningDone?: boolean` to UserProfile type.

## Commits

| Task | Commit | Description |
|------|--------|-------------|
| 1 | 3f6bdee | feat(04-04): overhaul ContractModal to full-screen cinematic experience |
| 2 | 41ae74d | feat(04-04): overhaul AvatarModal to premium Identity Selection screen |
| 3 | dbabfb4 | feat(04-04): create AwakeningScreen character appearance customization |
| 4 | 822a63e | feat(04-04): wire AwakeningScreen into onboarding flow and gate dashboard |

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

The AwakeningScreen appearance selections (base/face/outfit) are passed to the parent via `onComplete` but are not yet persisted to the save state or used to alter the Avatar's visual appearance. The `_appearance` parameter is acknowledged (prefixed with `_`) but not stored. This is intentional — the Avatar's appearance system will be connected in a future plan.

## Self-Check

- [x] `src/components/modals/ContractModal.tsx` — exists, has `fixed inset-0`
- [x] `src/components/modals/AvatarModal.tsx` — exists, has `fixed inset-0`
- [x] `src/components/modals/AwakeningScreen.tsx` — exists, exports `AwakeningScreen` and `AwakeningScreenProps`
- [x] `src/app/page.tsx` — has AwakeningScreen import and render, awakening in introStage
- [x] `src/lib/game/types.ts` — has `awakeningDone?: boolean` in UserProfile
- [x] TypeScript: `npx tsc --noEmit` — zero errors
- [x] All 4 task commits verified in git log
