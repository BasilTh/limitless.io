# Requirements: limitless.io

**Defined:** 2026-03-31
**Core Value:** A real accountability system disguised as an RPG — daily quests feel earned and consequences feel real.

## v1 Requirements

### AI Experience

- [ ] **AI-01**: Loading/thinking state visible in chat panel while Groq fetch is in-flight
- [x] **AI-02**: Typing cursor animation shows only on the most recent system message, not all previous ones
- [x] **AI-03**: Onboarding interview (Architect persona) progresses cleanly through all stages without display artifacts
- [ ] **AI-04**: Quest flavor text (Questmaster) loads asynchronously without blocking quest render

### Authentication

- [x] **AUTH-01**: User can sign up with email and password
- [x] **AUTH-02**: User can log in with email and password
- [x] **AUTH-03**: User session persists across browser refresh
- [x] **AUTH-04**: User can log out
- [x] **AUTH-05**: Unauthenticated users see a login/signup screen before the HUD

### Cloud State

- [x] **CLOUD-01**: User progress (XP, gold, level, rank) persists to Supabase
- [x] **CLOUD-02**: Daily quests and completion state persist to Supabase
- [x] **CLOUD-03**: Inventory (owned items, equipped items) persists to Supabase
- [x] **CLOUD-04**: Player profile (name, sigil, occupation, focus areas, path) persists to Supabase
- [x] **CLOUD-05**: Penalty/decay/failure streak state persists server-side
- [x] **CLOUD-06**: Save state is accessible on any device after login

### Code Architecture

- [x] **ARCH-01**: page.tsx split into focused component files — no single file exceeds 300 lines
- [x] **ARCH-02**: Color tokens (PURPLE, MAGENTA, RED, GOLD) defined as CSS custom properties, not JS constants
- [x] **ARCH-03**: All inline style={{ color }} calls replaced with CSS variable references
- [x] **ARCH-04**: Keyboard focus rings visible on all interactive inputs (outline-none removed from inputs)
- [x] **ARCH-05**: Sidebar icon buttons have aria-label attributes

### Visual Avatar System

- [x] **AVATAR-01**: Character screen renders a 2D avatar silhouette representing the player
- [x] **AVATAR-02**: Equipping a Weapon slot item updates the avatar with a visible weapon asset/overlay
- [x] **AVATAR-03**: Equipping an Armor slot item updates the avatar with an armor visual
- [x] **AVATAR-04**: Equipping a Trinket slot item adds a rarity-appropriate neon aura/glow to the avatar
- [x] **AVATAR-05**: Legendary items produce a pulsing animated aura on the avatar
- [x] **AVATAR-06**: Rust/decay state applies grayscale filter to avatar and all equipped item visuals

### Game Mechanics

- [ ] **MECH-01**: Midnight penalty check runs server-side — cannot be bypassed by clearing localStorage
- [ ] **MECH-02**: 5-day failure streak triggers server-side 20% gold deduction
- [ ] **MECH-03**: AI chat panel shows "SYSTEM PROCESSING..." typed line during all AI fetch calls

### Job Path Evolution

- [ ] **PATH-01**: At Level 10, Groq receives user's full task completion history for path analysis
- [ ] **PATH-02**: Catalyst presents 3 paths with copy personalized to user's actual task data
- [ ] **PATH-03**: Selecting a Job Path updates the UI primary accent color to the path's theme color
- [ ] **PATH-04**: Each Job Path unlocks 2-3 exclusive items in the Armory

### Mobile & Polish

- [ ] **MOB-01**: App is fully usable on 375px viewport with a bottom navigation bar
- [ ] **MOB-02**: All interactive touch targets are minimum 44×44px
- [ ] **SEO-01**: Pages have proper Open Graph meta tags for portfolio sharing
- [ ] **PERF-01**: Lighthouse score ≥ 90 on performance, accessibility, and SEO

## v2 Requirements

### Social

- **SOC-01**: User can share a quest completion card as an image
- **SOC-02**: Public profile page shows rank, level, and equipped items

### Advanced Mechanics

- **ADV-01**: Weekly challenge quests with bonus multipliers
- **ADV-02**: Achievement system with unlockable badges

## Out of Scope

| Feature | Reason |
|---------|--------|
| Real-time multiplayer / leaderboard | High complexity, not core to solo accountability value |
| Native iOS/Android app | Web-first; PWA sufficient for portfolio |
| Social feed / following | v2 after core loop is solid |
| Paid tiers | Portfolio demo — no monetization needed |
| Email notifications | Adds complexity, not critical for v1 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AI-01 | Phase 1 | Pending |
| AI-02 | Phase 1 | Complete |
| AI-03 | Phase 1 | Complete |
| AI-04 | Phase 1 | Pending |
| MECH-03 | Phase 1 | Pending |
| ARCH-04 | Phase 1 | Complete |
| ARCH-05 | Phase 1 | Complete |
| AUTH-01 | Phase 2 | Complete |
| AUTH-02 | Phase 2 | Complete |
| AUTH-03 | Phase 2 | Complete |
| AUTH-04 | Phase 2 | Complete |
| AUTH-05 | Phase 2 | Complete |
| CLOUD-01 | Phase 2 | Complete |
| CLOUD-02 | Phase 2 | Complete |
| CLOUD-03 | Phase 2 | Complete |
| CLOUD-04 | Phase 2 | Complete |
| CLOUD-05 | Phase 2 | Complete |
| CLOUD-06 | Phase 2 | Complete |
| ARCH-01 | Phase 3 | Complete |
| ARCH-02 | Phase 3 | Complete |
| ARCH-03 | Phase 3 | Complete |
| AVATAR-01 | Phase 4 | Complete |
| AVATAR-02 | Phase 4 | Complete |
| AVATAR-03 | Phase 4 | Complete |
| AVATAR-04 | Phase 4 | Complete |
| AVATAR-05 | Phase 4 | Complete |
| AVATAR-06 | Phase 4 | Complete |
| MECH-01 | Phase 5 | Pending |
| MECH-02 | Phase 5 | Pending |
| PATH-01 | Phase 6 | Pending |
| PATH-02 | Phase 6 | Pending |
| PATH-03 | Phase 6 | Pending |
| PATH-04 | Phase 6 | Pending |
| MOB-01 | Phase 7 | Pending |
| MOB-02 | Phase 7 | Pending |
| SEO-01 | Phase 7 | Pending |
| PERF-01 | Phase 7 | Pending |

**Coverage:**
- v1 requirements: 37 total
- Mapped to phases: 37
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-31*
