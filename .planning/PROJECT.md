# limitless.io

## What This Is

A Solo Leveling-inspired gamified productivity RPG built as a production-grade portfolio piece. Users are assigned daily quests tailored to their occupation and goals, earn XP/gold, equip gear, and face escalating consequences for failing — all presented through a cinematic dark-neon HUD aesthetic.

## Core Value

A real accountability system disguised as an RPG — daily quests feel earned and consequences feel real.

## Requirements

### Validated

- ✓ Cinematic onboarding (init screen → contract → avatar → AI interview) — Phase 0
- ✓ AI-generated daily quests tiered as boss/elite/common — Phase 0
- ✓ XP, gold, leveling, E→S rank system — Phase 0
- ✓ Penalty/corruption lockdown with decay and rust state — Phase 0
- ✓ Armory with 8 items, rarity glow system, buy/equip — Phase 0
- ✓ AI chat panel — Architect, Questmaster, Warden, Catalyst personas (Groq) — Phase 0
- ✓ Local storage save state — Phase 0

### Validated

- ✓ AI calls show loading state while awaiting Groq response — Phase 1
- ✓ Only the most recent chat message shows typing cursor (not all previous ones) — Phase 1
- ✓ Keyboard focus rings on all text inputs — Phase 1
- ✓ Sidebar nav buttons have aria-label attributes — Phase 1

### Active

- [ ] Onboarding interview flow bug-free end-to-end
- [ ] Users can create account and log in (Supabase Auth)
- [ ] Progress persists to cloud — accessible across devices after login
- [ ] page.tsx refactored into component modules (no file >300 lines)
- [ ] Character screen shows 2D avatar that visually reflects equipped items
- [ ] Equipped items add rarity-appropriate neon auras to avatar
- [ ] Midnight check is server-enforced, not bypassable via localStorage clear
- [ ] At Level 10, Groq analyzes task history and generates personalized Job Path recommendations
- [ ] Selecting a Job Path updates UI accent color and unlocks exclusive Armory items
- [ ] App works fully on mobile (375px viewport) with bottom nav
- [ ] Lighthouse 90+ on performance, accessibility, SEO

### Out of Scope

- Real-time multiplayer / leaderboard — complexity, not core to value
- Native mobile app — web-first
- Social features (follow users, share quests) — v2+
- Paid tiers / monetization — portfolio demo only

## Context

- Stack: Next.js 15 App Router, React 19, Tailwind CSS v4, Framer Motion, Lucide React, JetBrains Mono
- AI: Groq llama-3.3-70b-versatile via Vercel AI SDK
- All code currently in one 1,420-line page.tsx — refactor needed before scale
- Known bug: all chat messages show blinking cursor simultaneously (should only be last)
- Known gap: no loading states during AI fetch calls
- UI-REVIEW score: 19/24 (Visuals 4/4, all others 3/4)

## Constraints

- **Stack**: Next.js + Supabase — must stay within these for portfolio relevance
- **AI**: Groq API — keep existing personas and prompt engineering
- **Aesthetic**: OLED black, purple #a855f7, blue #445ef2, magenta #d946ef — never compromise the Solo Leveling HUD feel

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Supabase for auth + DB | Industry standard, integrates cleanly with Next.js App Router, free tier | — Pending |
| Groq llama-3.3-70b for all AI personas | Fast, cheap, strong enough for all 4 personas | ✓ Good |
| Single Tailwind v4 + custom CSS (SystemGlow.css) hybrid | Tailwind for layout/spacing, custom CSS for HUD-specific effects | ✓ Good |

---
*Last updated: 2026-03-31 — Phase 1 complete (AI Experience Fix)*
