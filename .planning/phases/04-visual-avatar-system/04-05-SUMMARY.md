---
phase: 04-visual-avatar-system
plan: "05"
subsystem: ui-aesthetic
tags: [neon-button, quest-cards, chat-input, radial-glow, typography, tailwind]
dependency_graph:
  requires: [04-04]
  provides: [premium-ui-layer, NeonButton-component]
  affects: [QuestDashboard, ChatPanel, CharacterScreen, globals.css]
tech_stack:
  added: []
  patterns: [gradient-border-hover, radial-glow-header, font-mono-system-text, neon-button-glow]
key_files:
  created:
    - src/components/ui/NeonButton.tsx
  modified:
    - src/components/quests/QuestDashboard.tsx
    - src/components/layout/ChatPanel.tsx
    - src/components/character/CharacterScreen.tsx
    - src/app/globals.css
    - src/components/modals/AvatarModal.tsx
decisions:
  - "Chat input terminal aesthetic applied to ChatPanel.tsx (not SystemStatus.tsx) — that is where the chat input actually lives"
  - "NeonButton uses border-2 + hover:shadow-[0_0_40px] pattern for glow effect — no custom CSS required"
  - "AvatarModal SIGIL_TYPES readonly cast fixed via 'as unknown as AvatarSigil[]' double-cast pattern"
metrics:
  duration: 12
  completed_date: "2026-04-01"
  tasks_completed: 4
  files_modified: 6
---

# Phase 04 Plan 05: Premium Aesthetic Layer Summary

One-liner: NeonButton component + animated gradient quest card borders + terminal chat input + radial purple header glows applied across the app.

## What Was Built

### Task 1: NeonButton Component (466a87f)
Created `src/components/ui/NeonButton.tsx` — a reusable button component with:
- Primary variant: `border-[#a855f7]` with `hover:shadow-[0_0_40px_#a855f7]` glow
- Secondary variant: `border-white/20` with subtle hover fill
- Glow floor line: animated span that expands full width on hover
- `fullWidth` prop, full HTML button attribute forwarding
- Exports: `NeonButton`, `NeonButtonProps`

### Task 2: Quest Card Gradient Borders (ced7a50 + 89c991a)
Applied animated gradient border wrapper to all three quest card types (boss, elite, common) in `QuestDashboard.tsx`:
- Outer wrapper with `p-[1px] group` gradient container
- Animated `via-[#a855f7]` to `#d946ef` gradient fades in on `group-hover`
- Cards lift with `hover:-translate-y-1` for depth
- All existing quest completion logic, XP display, and button actions preserved

### Task 3: Terminal Chat Input Aesthetic (ade698a)
Applied terminal style to `ChatPanel.tsx` (chat input is here, not SystemStatus.tsx):
- Container: `rounded-full bg-[#0a0a0a]` with `focus-within:border-[#a855f7]` and purple shadow
- Input: `font-mono`, transparent background, `placeholder-gray-600`
- Submit button: `rounded-full bg-[#1a1a1a]` with `hover:bg-[#a855f7]` fill + `Send` icon
- System chat messages: `font-mono` class added for AI/system text

### Task 4: Global UI Polish (6716e2f)
- **globals.css**: Added `font-family: var(--font-geist-sans, Inter, system-ui, sans-serif)` on `body` + `.font-system` utility class
- **CharacterScreen**: Radial `bg-[#a855f7]/5 blur-3xl` glow behind CHARACTER header; `mb-24` → `mb-32`, `mb-6` → `mb-8`, `gap-4` → `gap-5` equipment grid; header `motion.div` marked `relative`
- **QuestDashboard**: Radial `bg-[#a855f7]/5 blur-3xl` glow behind QUEST DASHBOARD header

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed JSX div nesting in QuestDashboard gradient border wrappers**
- **Found during:** Task 2 verification (tsc from worktree)
- **Issue:** Incremental edits to the boss/elite/common card wrappers left extra closing `</div>` tags creating malformed JSX structure
- **Fix:** Rewrote QuestDashboard.tsx with correctly nested gradient border wrapper pattern for all three card types
- **Files modified:** src/components/quests/QuestDashboard.tsx
- **Commit:** 89c991a

**2. [Rule 1 - Bug] Fixed pre-existing AvatarModal.tsx TypeScript error**
- **Found during:** Build verification
- **Issue:** `SIGIL_TYPES as AvatarSigil[]` cast fails because `as const` produces `readonly` tuple incompatible with mutable array type
- **Fix:** Changed to `SIGIL_TYPES as unknown as AvatarSigil[]` double-cast pattern (standard TypeScript practice for readonly → mutable)
- **Files modified:** src/components/modals/AvatarModal.tsx
- **Commit:** 89c991a

**3. [Plan Deviation - Correct Location] Terminal aesthetic applied to ChatPanel.tsx**
- **Plan specified:** Modify `src/components/system/SystemStatus.tsx`
- **Actual location:** Chat input lives in `src/components/layout/ChatPanel.tsx`
- **Action:** Applied terminal aesthetic to the correct file (ChatPanel.tsx)
- SystemStatus.tsx has no chat input — it shows profile/status info cards

## Known Stubs

None — all UI changes are wired to live data.

## Build Note

- Worktree TypeScript: **0 errors** (clean)
- Build from worktree is blocked by `SystemGlow.css` being untracked in git (pre-existing setup issue)
- Build from main project dir reads main branch files, not worktree — pre-existing AvatarModal error there was fixed in worktree only

## Self-Check

Files created/modified:
- src/components/ui/NeonButton.tsx — FOUND
- src/components/quests/QuestDashboard.tsx — FOUND
- src/components/layout/ChatPanel.tsx — FOUND
- src/components/character/CharacterScreen.tsx — FOUND
- src/app/globals.css — FOUND
- src/components/modals/AvatarModal.tsx — FOUND

Commits:
- 466a87f — feat(04-05): create NeonButton component
- ced7a50 — feat(04-05): apply animated gradient border to quest cards
- ade698a — feat(04-05): apply terminal aesthetic to chat input in ChatPanel
- 6716e2f — feat(04-05): global UI polish — radial glows, spacing, typography
- 89c991a — fix(04-05): correct JSX div nesting in QuestDashboard and AvatarModal TS cast

## Self-Check: PASSED
