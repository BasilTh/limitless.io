---
phase: 08-onboarding-ui-overhaul
plan: "01"
subsystem: onboarding-interview-screen
tags: [onboarding, full-screen, system-interview, state-machine]
dependency_graph:
  requires: []
  provides: [SystemInterviewScreen, full-screen-interview-stage]
  affects: [page.tsx, src/components/modals/SystemInterviewScreen.tsx]
tech-stack:
  added: []
  patterns: [full-screen-gate, display-only-overlay, prop-drilling-chat-state]
key-files:
  created:
    - src/components/modals/SystemInterviewScreen.tsx
  modified:
    - src/app/page.tsx
decisions:
  - Display-only overlay — SystemInterviewScreen receives all chat state as props; ChatPanel stays mounted for logic
  - Used if (!visible) return null pattern (no framer-motion) matching plan spec
  - font-mono applied to all text including user messages in this screen (cinematic interview aesthetic)
  - system-typed class applied to last system message only, matching ChatPanel behavior exactly
metrics:
  duration: ~10 minutes
  completed: 2026-04-02
  tasks: 2
  files: 2
---

# Phase 08 Plan 01: Full-Screen System Interview Screen Summary

Full-screen cinematic overlay (`SystemInterviewScreen`) that renders during `introStage === "interview"`, replacing the blank black screen with a styled chat log and input — while leaving the sidebar `ChatPanel` mounted to handle all logic.

## Tasks Completed

| Task | Description | Commit | Files |
|------|-------------|--------|-------|
| 1 | Create SystemInterviewScreen.tsx | 1ed4ff3 | src/components/modals/SystemInterviewScreen.tsx |
| 2 | Wire into page.tsx | 1ed4ff3 | src/app/page.tsx |

## What Was Built

`SystemInterviewScreen` is a display-only full-screen gate matching the `ContractModal`/`AwakeningScreen` pattern:

- `fixed inset-0 z-50` overlay on black background
- Radial purple glow: `rgba(168,85,247,0.08)` ellipse at center
- Scanline strip at top: purple gradient with `animate-pulse`
- Header: `// SYSTEM INTERVIEW` label, `THE SYSTEM REQUIRES DATA` h1, subtext — all `font-mono`
- Chat area: `max-h-[50vh]` scrollable panel, messages styled identically to ChatPanel (same border, bg, text/55 labels, `system-typed` on last system msg)
- `aiThinking` spinner renders `SYSTEM PROCESSING...` with `system-typed` class
- Input form: exact ChatPanel classes — `rounded-full bg-[#111111]`, `focus-within:border-[#a855f7]`, `focus-within:shadow-[0_0_15px...]`, Send button with purple hover

The component is wired in `page.tsx` after `<AwakeningScreen>` and before `<JobSelectionModal>`. When `profileReady` becomes true, `introStage` advances to `"awakening"`, setting `visible={false}` which returns null — the overlay disappears automatically.

## Decisions Made

1. **Display-only overlay** — All chat state (chatLog, chatInput, aiThinking, lastSystemMsgId, chatEndRef, handlers) passed as props. The sidebar ChatPanel remains mounted unconditionally so `submitChat` and `callAgent` continue to function normally.
2. **No framer-motion** — Plan specified `if (!visible) return null` pattern. ContractModal uses AnimatePresence but the plan explicitly requested the simpler null-return pattern for this component.
3. **font-mono on all text** — Applied to all content including user messages (plan spec: "Use font-mono for all text inside the component").

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — component is fully wired to live chat state from page.tsx.

## Self-Check: PASSED

- `src/components/modals/SystemInterviewScreen.tsx` — FOUND
- `src/app/page.tsx` updated with import + JSX — FOUND
- TypeScript compile: no errors
- Commit 1ed4ff3 — FOUND
