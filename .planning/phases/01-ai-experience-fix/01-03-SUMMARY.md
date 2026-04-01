---
phase: 01-ai-experience-fix
plan: "03"
subsystem: ui
tags: [accessibility, aria, keyboard, focus-ring, tailwind, react]

# Dependency graph
requires:
  - phase: 01-ai-experience-fix plan 01-01
    provides: cursor fix, chatLog state shape
  - phase: 01-ai-experience-fix plan 01-02
    provides: aiThinking state, SYSTEM PROCESSING indicator
provides:
  - Visible purple focus rings on both text inputs via focus-visible:ring Tailwind classes
  - aria-label attributes on all four sidebar nav buttons
  - Escape key dismissal for the contract modal
affects:
  - 03-code-architecture (these patterns should be preserved in component extraction)
  - 07-mobile-polish (Lighthouse accessibility score requires these fixes)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "focus-visible:ring-1 focus-visible:ring-purple-500/60 instead of outline-none on text inputs"
    - "aria-label mirrors title attribute on icon-only sidebar buttons"
    - "disabled={isDisabled} on buttons instead of opacity-only styling for a11y state"
    - "useEffect with window.addEventListener for keyboard modal dismissal"

key-files:
  created: []
  modified:
    - src/app/page.tsx

key-decisions:
  - "Use focus-visible (not focus) for ring — keyboard-only ring matches SystemGlow.css convention"
  - "purple-500/60 (#a855f7 60% opacity) matches --primary CSS variable for visual consistency"
  - "Add disabled={isDisabled} to sidebar buttons alongside aria-label — native disabled communicates state to assistive tech, opacity-only does not"
  - "Escape key mirrors NO button behavior (accepted: false + systemSay CONTRACT DECLINED)"

patterns-established:
  - "Input focus ring: focus-visible:ring-1 focus-visible:ring-purple-500/60 — use for all future text inputs"
  - "Icon-only buttons: always include both title and aria-label attributes"

requirements-completed:
  - ARCH-04
  - ARCH-05

# Metrics
duration: 8min
completed: 2026-03-31
---

# Phase 1 Plan 03: Accessibility Fixes Summary

**Purple focus rings on both text inputs via focus-visible:ring Tailwind, aria-labels on all four sidebar icon buttons, and Escape key handler added to contract modal**

## Performance

- **Duration:** 8 min
- **Started:** 2026-03-31T10:10:42Z
- **Completed:** 2026-03-31T10:18:00Z
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments
- Both text inputs (avatar name, chat) now show a purple focus ring on keyboard focus — `outline-none` removed and replaced with `focus-visible:ring-1 focus-visible:ring-purple-500/60`
- All four sidebar nav buttons now have `aria-label` attributes (Dashboard, Armory, Character, System) alongside existing `title` attributes
- Disabled sidebar buttons now have native `disabled` attribute for proper a11y state communication
- Contract modal can be dismissed with the Escape key (same behavior as clicking NO)

## Task Commits

Each task was committed atomically:

1. **Task 1: Fix input focus rings by removing outline-none** - `40d967c` (feat)
2. **Task 2: Add aria-labels to sidebar buttons and Escape key to contract modal** - `8411ab0` (feat)

**Plan metadata:** (docs commit pending)

## Files Created/Modified
- `src/app/page.tsx` - Removed `outline-none` from two inputs, added focus-visible ring classes; added `aria-label` and `disabled` to sidebar buttons; added contract modal Escape key useEffect

## Decisions Made
- Used `focus-visible` (not `focus`) for the ring so it only appears on keyboard navigation, consistent with the global `:focus-visible` rule already in SystemGlow.css
- `purple-500/60` chosen because `#a855f7` is exactly the `--primary` CSS variable value — visual consistency with the rest of the HUD
- Added `disabled={isDisabled}` to sidebar buttons alongside `aria-label` — opacity-only styling is invisible to assistive technology; native `disabled` attribute properly communicates disabled state
- Escape key declines the contract (mirrors NO button) rather than just closing — this is standard modal dismissal UX and matches user expectation

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Added disabled={isDisabled} to sidebar buttons**
- **Found during:** Task 2 (sidebar aria-labels)
- **Issue:** Plan already noted this as a "bonus accessibility fix" — sidebar buttons used opacity-35 for disabled state but no native `disabled` attribute, so screen readers could not detect the disabled state
- **Fix:** Added `disabled={isDisabled}` prop alongside the new `aria-label`; the existing `!isDisabled &&` onClick guard still works correctly
- **Files modified:** src/app/page.tsx
- **Verification:** TypeScript compiles clean, behavior unchanged for sighted users
- **Committed in:** 8411ab0 (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 2 — missing critical a11y state)
**Impact on plan:** Fix was already noted as a "bonus" in the plan spec. No scope creep.

## Issues Encountered
None - all three accessibility fixes applied cleanly with no TypeScript errors.

## Known Stubs
None - no placeholder data or TODO stubs introduced.

## Next Phase Readiness
- Phase 1 (AI Experience Fix) is now complete — all three plans done
- All five Phase 1 success criteria satisfied:
  1. Chat panel shows SYSTEM PROCESSING with blinking cursor (01-02)
  2. Only last system message has blinking cursor (01-01)
  3. Onboarding flow is clean (01-01, 01-02)
  4. Both text inputs show purple focus ring on keyboard focus (this plan)
  5. Sidebar nav buttons have aria-label attributes (this plan)
- Phase 2 (Auth & Cloud Database) can begin — no blockers

---
*Phase: 01-ai-experience-fix*
*Completed: 2026-03-31*

## Self-Check: PASSED

- FOUND: src/app/page.tsx
- FOUND: .planning/phases/01-ai-experience-fix/01-03-SUMMARY.md
- FOUND: commit 40d967c (feat: fix input focus rings)
- FOUND: commit 8411ab0 (feat: aria-labels and Escape key)
