---
phase: 04-visual-avatar-system
plan: "01"
subsystem: character-avatar
tags: [avatar, svg, css, character-screen, rusted-state]
dependency_graph:
  requires: []
  provides: [Avatar component, AvatarSlotAnchor, AvatarEquipped type, avatar.css slot anchors]
  affects: [src/app/character/Avatar.tsx, src/app/character/avatar.css]
tech_stack:
  added: []
  patterns: [SVG inline silhouette, CSS absolute positioning slot anchors, conditional class rusted state]
key_files:
  created:
    - src/app/character/Avatar.tsx
    - src/app/character/avatar.css
  modified: []
decisions:
  - "SVG inline (not img/background-image) so Plan 04-02 can layer overlay divs cleanly over the same DOM tree"
  - "Slot anchors are zero-size divs (width:0, height:0) — overlays in 04-02 position themselves relative to anchor, not avatar container"
  - "avatar-rusted wraps entire element including future overlays — single filter application, no per-child double-filtering"
  - "AvatarSlotAnchor exported as named component so Plan 04-02 can wrap it without re-implementing the data-slot pattern"
metrics:
  duration: "~5 minutes"
  completed: "2026-04-01"
  tasks: 2
  files_created: 2
  files_modified: 0
---

# Phase 4 Plan 01: Avatar SVG Silhouette and Slot Anchors Summary

**One-liner:** Inline SVG humanoid silhouette with three zero-size slot anchors (Weapon, Armor, Trinket) and CSS grayscale rusted-state filter.

## What Was Built

- `src/app/character/Avatar.tsx` — React client component (144 lines) rendering a 180×300px purple-tinted SVG humanoid with head, neck, torso, arms, and legs; three `AvatarSlotAnchor` divs positioned absolutely over the SVG; root wrapper takes `rusted` prop and applies `avatar-rusted` or `avatar-base` class accordingly.
- `src/app/character/avatar.css` — 61-line CSS file defining `.avatar-base`, `.avatar-rusted` (grayscale filter with `!important`), `.avatar-slot-anchor` base class, and three `[data-slot]` positional selectors (Weapon 42%/72%, Armor 38%/50%, Trinket 2%/50%); includes `prefers-reduced-motion` guard for Plan 04-02 legendary aura.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create Avatar SVG silhouette with slot anchor points | e82fd6f | src/app/character/Avatar.tsx |
| 2 | Write avatar.css with rusted filter and slot anchor styles | 49ccd4c | src/app/character/avatar.css |

## Decisions Made

1. **Inline SVG over image/CSS background** — Plan 04-02 needs to layer item overlay divs inside the same container; an inline SVG inside a `relative` wrapper makes anchor positioning straightforward.

2. **Zero-size slot anchors** — Each `AvatarSlotAnchor` div has `width: 0; height: 0` — it is a pure positioning origin. Plan 04-02 will render overlay content with `position: absolute` relative to this anchor, allowing independent positioning per slot without affecting layout flow.

3. **Single parent filter for rusted state** — `.avatar-rusted` on the wrapper applies grayscale once. Children receive `filter: none` to prevent double-application. This mirrors the `.item-rusted` pattern from SystemGlow.css.

4. **Exported `AvatarSlotAnchor`** — Exported as a named component so Plan 04-02 can co-locate overlay rendering without rewriting the `data-slot` pattern.

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — this component is a complete foundation layer. The `equipped` prop is received but not yet consumed visually (item overlay rendering is Plan 04-02's responsibility). The `_equipped` prop name signals intentional deferral. No placeholder text or hardcoded empty-state renders that block the plan's goal.

## Self-Check: PASSED

Files exist:
- FOUND: src/app/character/Avatar.tsx
- FOUND: src/app/character/avatar.css

Commits exist:
- FOUND: e82fd6f (feat(04-01): create Avatar SVG silhouette with slot anchor points)
- FOUND: 49ccd4c (feat(04-01): add avatar.css with rusted filter and slot anchor styles)
