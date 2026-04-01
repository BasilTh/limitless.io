---
phase: 04-visual-avatar-system
plan: "02"
subsystem: character-avatar
tags: [avatar, overlays, rarity-aura, svg, css-animation, weapon, armor]
dependency_graph:
  requires: [04-01 Avatar SVG silhouette and slot anchors]
  provides: [AvatarOverlays component, AvatarOverlayProps type, rarity aura CSS classes, legendaryAuraPulse keyframe]
  affects: [src/app/character/AvatarOverlays.tsx, src/app/character/avatar.css]
tech_stack:
  added: []
  patterns: [SVG inline overlays, CSS keyframe animation, highest-rarity selection logic, rusted gate pattern]
key_files:
  created:
    - src/app/character/AvatarOverlays.tsx
  modified:
    - src/app/character/avatar.css
decisions:
  - "AvatarOverlays renders as a React Fragment of absolutely-positioned divs — no wrapper element needed since Avatar.tsx's relative container serves as the positioning parent"
  - "Weapon and Armor overlays use inline SVG shapes embedded in divs positioned to match data-slot anchors from 04-01"
  - "Aura ring is a borderless 200x200 circle (border-radius:50%) whose glow comes entirely from box-shadow — no border, no fill"
  - "rusted gate omits the rarity modifier class (avatar-aura-{rarity}) but keeps the base avatar-aura div — parent filter handles grayscale"
  - "getHighestRarity iterates ORDER array [Legendary, Epic, Rare, Common] and returns first match — deterministic for mixed-rarity loadouts"
metrics:
  duration: "~3 minutes"
  completed: "2026-04-01"
  tasks: 2
  files_created: 1
  files_modified: 1
---

# Phase 4 Plan 02: Avatar Overlays and Rarity Aura System Summary

**One-liner:** Weapon SVG dagger overlay, armor SVG breastplate overlay, and four-tier rarity aura ring with legendaryAuraPulse CSS keyframe animation layered over the Avatar silhouette.

## What Was Built

- `src/app/character/AvatarOverlays.tsx` — React client component (154 lines) exporting `AvatarOverlays` and `AvatarOverlayProps`. Conditionally renders a weapon overlay (SVG dagger with purple stroke) when `equipped.Weapon` is truthy, an armor overlay (SVG breastplate with blue stroke) when `equipped.Armor` is truthy, and an aura ring div with the appropriate `avatar-aura-{rarity}` class based on the highest rarity among all equipped items. When `rusted` is true, the aura ring omits the rarity class so the parent `avatar-rusted` filter applies cleanly.

- `src/app/character/avatar.css` (extended, now 149 lines) — Four new rarity aura classes (`avatar-aura-common`, `avatar-aura-rare`, `avatar-aura-epic`, `avatar-aura-legendary`) with scaled neon box-shadow intensities mirroring the SystemGlow.css glow hierarchy. `@keyframes legendaryAuraPulse` at 2.4s ease-in-out alternates filter brightness/saturation and box-shadow spread at 50% keyframe. `prefers-reduced-motion` override disables the animation. Overlay positional classes added for weapon and armor anchors.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create AvatarOverlays component with slot visuals and aura ring | e9bd3cc | src/app/character/AvatarOverlays.tsx |
| 2 | Add rarity aura classes and legendary pulse keyframe to avatar.css | 936f5c3 | src/app/character/avatar.css |

## Decisions Made

1. **React Fragment as root** — `AvatarOverlays` returns `<>...</>` rather than a wrapper div. The Avatar.tsx container is already `position: relative`, so the overlays position themselves within it without adding a new stacking context layer.

2. **Inline SVG shapes for weapon/armor** — Simple geometric SVG paths embedded inline rather than image files. This keeps the overlay visually coherent with the existing purple/blue palette and allows the parent grayscale filter to affect them correctly in rusted state.

3. **Box-shadow-only aura ring** — The ring div has no border, no background fill — the glow is purely `box-shadow`. This is invisible when the browser applies the grayscale filter in rusted state (no sharp edge artifacts) and produces the neon halo effect correctly.

4. **Deterministic rarity selection** — `getHighestRarity` walks `["Legendary", "Epic", "Rare", "Common"]` in order, returning the first match. If a player equips a Legendary Weapon and a Common Armor, they get the Legendary aura.

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — `AvatarOverlays` is complete and ready for integration. It needs to be imported into the character screen and passed `equipped`, `rusted`, and `itemPool` props. Plan 04-03 will wire `Avatar` and `AvatarOverlays` together into the CharacterScreen component.

## Self-Check: PASSED

Files exist:
- FOUND: src/app/character/AvatarOverlays.tsx
- FOUND: src/app/character/avatar.css (modified)

Commits exist:
- FOUND: e9bd3cc (feat(04-02): create AvatarOverlays component with weapon/armor/aura overlays)
- FOUND: 936f5c3 (feat(04-02): add rarity aura classes and legendaryAuraPulse keyframe to avatar.css)
