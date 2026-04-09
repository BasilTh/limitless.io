# Limitless.io 2.0 — Project Plan (SKELETON)

## Status: REQUIREMENTS INTERVIEW IN PROGRESS

---

## v1 Inventory (what exists)

### Stack
- Next.js 15, Supabase, Tailwind 4, Framer Motion 12, Spline 3D (@splinetool/react-spline 4.1)
- Vercel AI SDK + multi-provider (Google Gemini, Groq, OpenAI)
- TypeScript 5, React 19

### Architecture (pain points)
- MONOLITH: All state in one page.tsx (~500+ lines)
- Dual persistence: localStorage + Supabase (fragile, race conditions)
- No state manager (no Zustand, no Redux)
- Game logic tangled into components
- No proper routing — SPA on single page

### Features
**Game Core**
- XP / Gold / Level / Rank (E→D→C→B→A→S, 25 levels)
- Daily quests (AI-generated, 6 per day)
- Great Quest (weekly boss)
- Penalty quest (triggered on failure)
- Decay system (rusted state on multi-day failure)
- Job Paths (9 paths across 4 categories, XP multipliers)

**Character**
- Avatar: sigil (blade/wolf/crown), name, age, occupation
- Appearance layers: base/face/outfit
- Category detection from occupation text: interior_design/developer/student/generic
- Spline 3D interactive scene (bodyType/skinGlow variables)

**Onboarding**
- InitCinematic → AwakeningScreen (Spline) → SystemInterviewScreen → ContractModal → JobSelectionModal

**UI Screens**
- QuestDashboard (main loop)
- CharacterScreen + AvatarOverlays
- Armory/Shop (items by rarity: Common/Rare/Epic/Legendary)
- SystemStatus
- ChatPanel (AI Warden conversation)
- CorruptionLockdown (penalty overlay)
- RankUpToast

**Layout**
- Navbar + Sidebar + ChatPanel (persistent)

**Backend**
- Supabase: cloud save/load
- API routes: /api/agent (AI)
- Middleware: auth guard

---

## 2.0 Plan (TBD — pending answers)

### Architecture Target (proposed)
- [ ] TBD: State management strategy
- [ ] TBD: Feature scope
- [ ] TBD: Stack changes
- [ ] TBD: Clean rewrite vs. migration

### Phases
TBD after requirements interview

---

## Questions asked: 2026-04-09
See conversation for user answers.
