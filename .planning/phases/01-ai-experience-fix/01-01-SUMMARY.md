---
phase: 01-ai-experience-fix
plan: 01
subsystem: ui
tags: [react, usememo, css, animation, chat]

# Dependency graph
requires: []
provides:
  - "lastSystemMsgId useMemo derived value scans chatLog from end"
  - "system-typed CSS class conditionally applied only to last system message"
affects: [01-02, 01-03, 03-01]

# Tech tracking
tech-stack:
  added: []
  patterns: ["useMemo for derived chat state from chatLog array"]

key-files:
  created: []
  modified:
    - src/app/page.tsx

key-decisions:
  - "Use useMemo scanning chatLog from end to find last system message ID — O(n) but chatLog is short and React memoizes correctly"
  - "Conditional applied as m.from === 'system' && m.id === lastSystemMsgId to maintain type-narrowing intent"

patterns-established:
  - "Derived chat display state: use useMemo near profileReady/introStage block, not inline in JSX"

requirements-completed: [AI-02, AI-03]

# Metrics
duration: 8min
completed: 2026-03-31
---

# Phase 1 Plan 01: Fix Typing Cursor Summary

**Blinking cursor bug fixed — `system-typed` now conditionally applied only to the last system message in chatLog via `useMemo`-derived `lastSystemMsgId`**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-03-31T07:43:00Z
- **Completed:** 2026-03-31T07:51:09Z
- **Tasks:** 1 of 1
- **Files modified:** 1

## Accomplishments

- Added `lastSystemMsgId` useMemo after `introStage` that scans chatLog from the end to find the most recent system message ID
- Updated chat render block so `system-typed` class only applies when `m.from === "system" && m.id === lastSystemMsgId`
- All prior system messages now render as plain text with no blinking `::after` cursor
- TypeScript compiles with zero errors

## Task Commits

1. **Task 1: Compute last system message ID and conditionally apply system-typed class** - `f98c80b` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified

- `src/app/page.tsx` - Added `lastSystemMsgId` useMemo (lines 442-448) and updated chat render span className at line 1023

## Decisions Made

- `useMemo` with `[chatLog]` dependency is the correct choice — recomputes when chatLog changes, which is exactly when the last system message may change
- No CSS changes required — `SystemGlow.css` `.system-typed::after` definition is correct as-is

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Cursor bug fixed; ready for plan 01-02 (AI loading states)
- No regressions — only chat render conditional changed, all other behavior identical

---
*Phase: 01-ai-experience-fix*
*Completed: 2026-03-31*
