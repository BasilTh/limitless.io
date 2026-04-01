---
phase: 03-code-architecture
plan: 02
subsystem: ui
tags: [css-custom-properties, tailwind, css-tokens, color-system]

# Dependency graph
requires:
  - phase: 03-01
    provides: extracted component files (QuestDashboard, Armory, CharacterScreen, SystemStatus, modals, layout) that had inline style={{ color }} calls to migrate
provides:
  - CSS custom properties --color-purple, --color-magenta, --color-red, --color-gold defined in globals.css :root
  - Zero inline style={{ color: CONSTANT }} calls in any .tsx file
  - All neon colors now referenced via text-[var(--color-X)] Tailwind utility classes
  - Color prop strings (PURPLE: string, MAGENTA: string, RED: string) removed from component interfaces
affects: [04-visual-avatar-system, 06-job-path-evolution]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "CSS custom property tokens in :root for all brand/neon color values"
    - "Tailwind arbitrary value syntax text-[var(--color-X)] for CSS variable color references"
    - "Conditional colors via className={condition ? 'text-[var(--color-X)]' : 'text-white/75'} pattern"
    - "Lucide icon color via className instead of color prop"

key-files:
  created: []
  modified:
    - src/app/globals.css
    - src/app/page.tsx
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

key-decisions:
  - "InfoCard accent prop title text style={{ color: `${accent}bb` }} kept as style prop — dynamic opacity on dynamic color cannot be a static CSS var reference"
  - "HUD_GLOW and HUD_GLOW_SOFT kept as Tailwind className strings passed to JobSelectionModal (not color constants)"
  - "Lucide icon color replaced with className using currentColor inheritance instead of color prop"

patterns-established:
  - "Pattern 1: All brand/neon colors defined as CSS custom properties in globals.css :root — single source of truth"
  - "Pattern 2: Consume colors via text-[var(--color-X)] Tailwind arbitrary value syntax — no JS string constants for colors"
  - "Pattern 3: Dynamic colors (opacity modifiers, runtime values) may remain as style props — CSS vars are for static tokens only"

requirements-completed: [ARCH-02, ARCH-03]

# Metrics
duration: 35min
completed: 2026-04-01
---

# Phase 3 Plan 2: CSS Token Consolidation Summary

**Four neon color constants (PURPLE, MAGENTA, RED, GOLD) moved from JS variables to CSS custom properties in globals.css, with all 15 component files updated to use text-[var(--color-X)] Tailwind classes instead of inline style={{ color }} props**

## Performance

- **Duration:** ~35 min
- **Started:** 2026-04-01T00:00:00Z
- **Completed:** 2026-04-01T00:35:00Z
- **Tasks:** 3 (2 auto + 1 human-verify)
- **Files modified:** 16

## Accomplishments

- Added --color-purple, --color-magenta, --color-red, --color-gold to globals.css :root block
- Eliminated all inline style={{ color: PURPLE/MAGENTA/RED }} calls across 15 component files
- Removed PURPLE/MAGENTA/RED JS constant declarations from page.tsx and color prop interfaces from all components
- Neon visual appearance verified identical by human review (user approved at checkpoint)

## Task Commits

1. **Task 1: Add CSS custom properties to globals.css** - `7d2ce3f` (feat)
2. **Task 2: Replace all inline style={{ color }} calls with CSS variable class references** - `610f746` (feat)
3. **Task 3: Verify neon colors after CSS token consolidation** - Human checkpoint, approved by user

**Plan metadata:** (final docs commit — see completion)

## Files Created/Modified

- `src/app/globals.css` - Added --color-purple, --color-magenta, --color-red, --color-gold to :root block
- `src/app/page.tsx` - Removed PURPLE/MAGENTA/RED constant declarations and all color prop passing to components
- `src/components/layout/Navbar.tsx` - Replaced style={{ color: PURPLE }} with text-[var(--color-purple)] classNames
- `src/components/layout/Sidebar.tsx` - Replaced icon color prop with className conditional
- `src/components/layout/ChatPanel.tsx` - Replaced inline color styles with CSS var class names
- `src/components/quests/QuestDashboard.tsx` - Most complex: many conditional color replacements
- `src/components/shop/Armory.tsx` - Replaced color props and style attributes
- `src/components/character/CharacterScreen.tsx` - Replaced color prop usage
- `src/components/system/SystemStatus.tsx` - Replaced RED/PURPLE color references
- `src/components/modals/ContractModal.tsx` - Replaced inline color styles
- `src/components/modals/AvatarModal.tsx` - Replaced inline color styles
- `src/components/modals/JobSelectionModal.tsx` - Replaced color props, kept HUD_GLOW className strings
- `src/components/modals/CorruptionLockdown.tsx` - Replaced conditional color styles
- `src/components/modals/RankUpToast.tsx` - Replaced inline color styles
- `src/components/modals/InitCinematic.tsx` - Replaced inline color styles
- `src/components/ui/InfoCard.tsx` - Kept dynamic `${accent}bb` style prop per Rule 11 (dynamic value)

## Decisions Made

- InfoCard's `style={{ color: \`${accent}bb\` }}` kept as a style prop because it uses dynamic opacity on a runtime color value — cannot be expressed as a static CSS variable reference
- HUD_GLOW and HUD_GLOW_SOFT are Tailwind class strings (not color constants) and were kept as props to JobSelectionModal
- Lucide icon `color` props replaced with `className` using currentColor inheritance — proper approach for lucide-react icons

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- globals.css conflict during stash pop when merging worktree branch — resolved by combining the token definitions from the worktree with the cursor rules and body styles from the stash

## Known Stubs

None — all color tokens are wired and rendering. InfoCard's dynamic `${accent}bb` opacity is intentional per plan Rule 11.

## Next Phase Readiness

- Phase 3 complete: page.tsx is under 300 lines (03-01) and all color tokens are CSS custom properties (03-02)
- Phase 4 (Visual Avatar System) can proceed — CSS var patterns are established
- Phase 6 (Job Path Evolution PATH-03: job path overrides primary accent color) can use CSS variable override pattern established here

---
*Phase: 03-code-architecture*
*Completed: 2026-04-01*
