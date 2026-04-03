# Roadmap: limitless.io

## Overview

Seven phases transform limitless.io from a polished single-file prototype into a production-grade full-stack portfolio piece. Phases 1-3 fix bugs and establish the backend foundation. Phases 4-6 build the signature features (visual avatar, server-side mechanics, AI Job Path evolution). Phase 7 delivers mobile layout and Lighthouse-grade polish for portfolio presentation.

## Phases

- [x] **Phase 1: AI Experience Fix** - Fix blinking cursor bug, add loading states, fix keyboard accessibility (completed 2026-03-31)
- [ ] **Phase 2: Auth & Cloud Database** - Supabase auth + schema, migrate save state from localStorage to cloud
- [x] **Phase 3: Code Architecture** - Refactor page.tsx into components, centralize CSS color tokens (completed 2026-04-01)
- [x] **Phase 4: Visual Avatar System** - 2D character avatar with item overlays and rarity auras (completed 2026-04-01)
- [x] **Phase 8: Onboarding & UI/UX Overhaul** - Full-screen System Interview, avatar appearance layers, quest card polish (completed 2026-04-02)
- [ ] **Phase 5: Enhanced Game Mechanics** - Server-side midnight check, decay logic, streak enforcement
- [ ] **Phase 6: Job Path Evolution** - AI task history analysis, path theme colors, exclusive Armory items
- [ ] **Phase 7: Mobile & Portfolio Polish** - Mobile nav, Lighthouse 90+, Open Graph meta, final refinements

## Phase Details

### Phase 1: AI Experience Fix
**Goal**: Eliminate known AI/UX bugs and add missing polish that makes the app feel unfinished
**Depends on**: Nothing (isolated fixes)
**Requirements**: AI-01, AI-02, AI-03, AI-04, MECH-03, ARCH-04, ARCH-05
**Success Criteria** (what must be TRUE):
  1. Chat panel shows "SYSTEM PROCESSING..." with blinking cursor while any Groq call is in-flight
  2. Only the most recently received system message has the blinking cursor — all prior messages are static
  3. Onboarding flows through challenge → avatar → interview → done with no visual artifacts
  4. Both text inputs show a visible purple focus ring on keyboard focus
  5. Sidebar nav buttons have aria-label attributes readable by screen readers

Plans:
- [x] 01-01: Fix typing cursor — scope and isolate the blinking cursor bug, apply fix so only last message animates
- [x] 01-02: Add AI loading states — thinking boolean + SYSTEM PROCESSING line for all four Groq call sites
- [x] 01-03: Accessibility fixes — input focus rings, sidebar aria-labels, contract modal escape key

### Phase 2: Auth & Cloud Database
**Goal**: Replace localStorage with Supabase cloud persistence and add email/password authentication
**Depends on**: Phase 1
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, CLOUD-01, CLOUD-02, CLOUD-03, CLOUD-04, CLOUD-05, CLOUD-06
**Success Criteria** (what must be TRUE):
  1. User can sign up, log in, and log out with email and password
  2. Session persists across browser refresh without re-login
  3. All game state (XP, gold, quests, inventory, profile, penalty state) loads from Supabase on login
  4. Quest completions and XP gains write to Supabase in real-time
  5. Logging in on a second device shows the same progress as the first device

Plans:
- [x] 02-01: Supabase setup — project, schema design, RLS policies, env vars, Next.js client
- [x] 02-02: Auth UI — login/signup screens with HUD aesthetic, session provider, auth guards
- [x] 02-03: State migration — replace all localStorage read/write with Supabase queries, handle loading states

### Phase 3: Code Architecture
**Goal**: Refactor the 1,420-line page.tsx into maintainable component modules and fix CSS token fragmentation
**Depends on**: Phase 2
**Requirements**: ARCH-01, ARCH-02, ARCH-03
**Success Criteria** (what must be TRUE):
  1. No single component file exceeds 300 lines
  2. All color values reference CSS custom properties — zero inline style={{ color }} calls in JSX
  3. Components are co-located by feature: quests/, shop/, character/, system/, modals/
  4. App behavior is identical before and after refactor (no regressions)

Plans:
- [x] 03-01: Component extraction — split page.tsx into QuestDashboard, Armory, CharacterScreen, SystemStatus, modal components
- [x] 03-02: CSS token consolidation — move PURPLE/MAGENTA/RED/GOLD to CSS vars, replace all inline style={{ color }} references

### Phase 4: Visual Avatar System
**Goal**: Build a 2D character avatar on the Character screen that visually reflects equipped items and rarity auras
**Depends on**: Phase 3
**Requirements**: AVATAR-01, AVATAR-02, AVATAR-03, AVATAR-04, AVATAR-05, AVATAR-06
**Success Criteria** (what must be TRUE):
  1. Character screen shows a stylized 2D silhouette avatar for the player
  2. Equipping a Weapon item adds a visible weapon overlay/asset to the avatar
  3. Equipping an Armor item visually changes the avatar's body appearance
  4. Equipping any item applies a neon glow aura scaled to item rarity (Common → Legendary)
  5. Legendary item aura pulses with animation
  6. Rust/decay state applies grayscale to avatar and all overlays

Plans:
- [x] 04-01: Avatar base — design and implement SVG/CSS 2D character silhouette with slot attachment points
- [x] 04-02: Item overlays — create weapon/armor/trinket visual layers, rarity glow system on avatar
- [x] 04-03: Character screen redesign — integrate avatar into an expanded character layout, equippedAppearance state
- [x] 04-04: Onboarding overhaul — cinematic contract, identity selection, Awakening screen, dashboard gate
- [x] 04-05: Component aesthetics — NeonButton, quest card gradient borders, terminal chat input, radial glows

### Phase 5: Enhanced Game Mechanics
**Goal**: Move the penalty and decay system from client-side localStorage to server-enforced logic
**Depends on**: Phase 2
**Requirements**: MECH-01, MECH-02
**Success Criteria** (what must be TRUE):
  1. Midnight check runs via a server-side cron or API route — cannot be bypassed by clearing localStorage
  2. 5-day failure streak triggers a server-side gold deduction of 20% recorded in the database
  3. Rust state is derived from database failure streak count, not from a localStorage flag
  4. A user who clears their browser data but logs back in still faces active penalties

Plans:
- [ ] 05-01: Server-side midnight check — API route + Supabase cron/scheduled function for daily penalty evaluation
- [ ] 05-02: Server-enforced decay — derive rust/decay state from DB failure_days column, remove client-side decay logic

### Phase 6: Job Path Evolution
**Goal**: Make Level 10 Job Path selection use real task history and have persistent visual consequences
**Depends on**: Phase 2, Phase 5
**Requirements**: PATH-01, PATH-02, PATH-03, PATH-04
**Success Criteria** (what must be TRUE):
  1. Catalyst AI receives the user's actual completed quest history from Supabase when generating path recommendations
  2. Each path description directly references the user's occupation, focus areas, and completion patterns
  3. Selecting a path updates the UI primary color to the path's assigned accent (e.g. Architect → gold, Mage → cyan)
  4. Each path adds 2-3 exclusive items to the Armory not available to other paths

Plans:
- [ ] 06-01: Task history integration — store completed quest log in Supabase, pass to Catalyst prompt at Level 10
- [ ] 06-02: Path themes — assign accent color per path, apply on selection via CSS variable override
- [ ] 06-03: Exclusive items — add 6-9 path-exclusive items to ITEM_POOL, gate by selectedPath in Armory

### Phase 7: Mobile & Portfolio Polish
**Goal**: Make the app fully usable on mobile and achieve Lighthouse 90+ for portfolio presentation
**Depends on**: Phase 4, Phase 6
**Requirements**: MOB-01, MOB-02, SEO-01, PERF-01
**Success Criteria** (what must be TRUE):
  1. All four sections (Dashboard, Armory, Character, System) are accessible and usable on 375px viewport
  2. A bottom navigation bar replaces the sidebar on mobile
  3. All interactive elements are minimum 44×44px touch targets
  4. Lighthouse performance, accessibility, and SEO scores each ≥ 90
  5. Open Graph meta tags are set for social sharing / portfolio linking

Plans:
- [ ] 07-01: Mobile layout — bottom nav bar, responsive adjustments for all sections at 375px/768px
- [ ] 07-02: Lighthouse pass — image optimization, meta tags, aria improvements, performance budgets

### Phase 8: Onboarding & UI/UX Overhaul
**Goal**: Close remaining onboarding gaps and wire Awakening appearance choices into the avatar engine
**Depends on**: Phase 4
**Success Criteria** (what must be TRUE):
  1. During `introStage === "interview"`, a full-screen cinematic overlay shows the AI chat — no blank screen
  2. Awakening appearance selections (base, face, outfit) persist to `save.profile.appearance`
  3. Avatar.tsx renders visually distinct SVG shapes for all 6 appearance variants
  4. Quest card hover lifts by `-translate-y-2` on all tiers

Plans:
- [x] 08-01: SystemInterviewScreen — full-screen cinematic overlay for the interview onboarding stage
- [x] 08-02: Avatar appearance layers — wire Awakening to avatar, persist choices, fix quest card lift

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. AI Experience Fix | 3/3 | Complete   | 2026-03-31 |
| 2. Auth & Cloud Database | 3/3 | Complete   | 2026-04-01 |
| 3. Code Architecture | 2/2 | Complete   | 2026-04-01 |
| 4. Visual Avatar System | 5/5 | Complete   | 2026-04-01 |
| 8. Onboarding & UI/UX Overhaul | 2/2 | Complete | 2026-04-02 |
| 5. Enhanced Game Mechanics | 0/2 | Not started | - |
| 6. Job Path Evolution | 0/3 | Not started | - |
| 7. Mobile & Portfolio Polish | 0/2 | Not started | - |
