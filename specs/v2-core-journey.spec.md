# Feature Specification: Limitless.io v2.0 — Core Journey

## Overview

Limitless.io v2.0 is a clean rewrite of a gamified productivity app. The user progresses through a four-stage onboarding journey — Sign-up → AI Interview → Avatar Creation → Quest Dashboard — driven by a deterministic state machine. The aesthetic shifts from generic dark-mode to a **Night City cyberpunk** visual language: high-contrast void backgrounds, neon-glow borders, and CSS glitch effects. The dashboard uses **D3.js scrollytelling** where component nodes translate vertically based on scroll position.

---

## Locked Feature List

| # | Feature | Stage | Priority |
|---|---------|-------|----------|
| F-01 | Supabase Auth sign-up/login (email + OAuth) | Sign-up | Must-have |
| F-02 | AI-driven personality interview (structured prompts) | AI Interview | Must-have |
| F-03 | Avatar builder (archetype, appearance, sigil) | Avatar Creation | Must-have |
| F-04 | Quest dashboard with daily/great/penalty quests | Quest Dashboard | Must-have |
| F-05 | XP / Gold / Level / Rank progression system | Quest Dashboard | Must-have |
| F-06 | Job Path selection with XP multipliers | Avatar Creation | Must-have |
| F-07 | Night City cyberpunk CSS system | All stages | Must-have |
| F-08 | D3.js scrollytelling dashboard layout | Quest Dashboard | Must-have |
| F-09 | Character-building state machine (journey orchestrator) | All stages | Must-have |
| F-10 | AI Warden chat panel (quest flavor, coaching) | Quest Dashboard | Should-have |
| F-11 | Penalty / decay / corruption system | Quest Dashboard | Should-have |
| F-12 | Armory / item shop | Quest Dashboard | Nice-to-have |
| F-13 | Minimal UI SFX (terminal blips, clicks, ambient hum) | All stages | Should-have |
| F-14 | Mission Archetype registry (template quest backbone) | Quest Dashboard | Must-have |

---

## Character-Building State Machine

### State Definitions

```
┌─────────────────────────────────────────────────────────────────────┐
│                    JOURNEY STATE MACHINE                            │
│                                                                     │
│  ┌──────────┐    ┌──────────────┐    ┌────────────────┐    ┌─────┐ │
│  │  SIGNUP   │───▶│ AI_INTERVIEW │───▶│ AVATAR_CREATE  │───▶│READY│ │
│  └──────────┘    └──────────────┘    └────────────────┘    └─────┘ │
│       │                │                     │                │     │
│       ▼                ▼                     ▼                ▼     │
│  SignUpScreen    InterviewScreen      AvatarScreen      Dashboard   │
└─────────────────────────────────────────────────────────────────────┘
```

### State Transition Table

| Current State | Guard Condition | Trigger Event | Next State | Side Effect |
|---------------|-----------------|---------------|------------|-------------|
| `SIGNUP` | No authenticated session | User visits `/` | `SIGNUP` (stay) | Render SignUpScreen |
| `SIGNUP` | — | `AUTH_SUCCESS` | `AI_INTERVIEW` | Create empty profile row in Supabase |
| `AI_INTERVIEW` | `profile.interview_complete === false` | — | `AI_INTERVIEW` (stay) | Render InterviewScreen |
| `AI_INTERVIEW` | — | `INTERVIEW_DONE` | `AVATAR_CREATE` | Persist occupation, focusAreas, archetype to profile |
| `AVATAR_CREATE` | `profile.avatar_complete === false` | — | `AVATAR_CREATE` (stay) | Render AvatarScreen |
| `AVATAR_CREATE` | — | `AVATAR_SAVED` | `READY` | Persist appearance, sigil, jobPath; set `onboarding_complete = true` |
| `READY` | `profile.onboarding_complete === true` | — | `READY` (stay) | Render Quest Dashboard |

### Implementation: Zustand Store

```typescript
type JourneyStage = 'SIGNUP' | 'AI_INTERVIEW' | 'AVATAR_CREATE' | 'READY';

interface JourneyState {
  stage: JourneyStage;
  advance: (event: JourneyEvent) => void;
  hydrate: (profile: Profile) => void; // Derive stage from DB on reload
}
```

**Hydration logic** (on page load / auth change):
```
if (!session)                         → SIGNUP
if (!profile.interview_complete)      → AI_INTERVIEW
if (!profile.avatar_complete)         → AVATAR_CREATE
else                                  → READY
```

This means the state machine is **resumable** — if the user closes the browser mid-interview and returns, they resume where they left off.

### Detailed Journey Flowchart

```
                         ┌─────────────┐
                         │  User lands  │
                         │   on app     │
                         └──────┬───────┘
                                │
                         ┌──────▼───────┐
                         │  Has Supabase │
                         │  session?     │
                         └──┬────────┬──┘
                          No│        │Yes
                    ┌───────▼──┐  ┌──▼──────────────┐
                    │ SIGNUP    │  │ Fetch profile    │
                    │ Screen    │  │ from Supabase    │
                    └───┬──────┘  └──┬───────────────┘
                        │            │
                  AUTH_SUCCESS     ┌──▼──────────────────┐
                        │         │ interview_complete?  │
                        │         └──┬───────────┬──────┘
                        │          No│           │Yes
                    ┌───▼──────────▼─┐    ┌─────▼───────────┐
                    │ AI_INTERVIEW    │    │ avatar_complete? │
                    │ Screen          │    └──┬──────────┬───┘
                    │                 │     No│          │Yes
                    │ • Occupation    │  ┌───▼────────┐ │
                    │ • Focus areas   │  │ AVATAR_     │ │
                    │ • Archetype     │  │ CREATE      │ │
                    │ • AI probing    │  │ Screen      │ │
                    │   questions     │  │             │ │
                    └───┬─────────────┘  │ • Sigil     │ │
                        │                │ • Appearance│ │
                  INTERVIEW_DONE         │ • Job Path  │ │
                        │                └──┬──────────┘ │
                        │             AVATAR_SAVED       │
                        │                   │            │
                        └───────┬───────────┘            │
                                │                        │
                         ┌──────▼────────────────────────▼──┐
                         │            READY                  │
                         │       Quest Dashboard             │
                         │                                   │
                         │  ┌─────────────────────────────┐  │
                         │  │  D3 Scrollytelling Layout   │  │
                         │  │                             │  │
                         │  │  Node 0: System HUD         │  │
                         │  │  Node 1: Quest Board        │  │
                         │  │  Node 2: Character Panel    │  │
                         │  │  Node 3: AI Warden Chat     │  │
                         │  └─────────────────────────────┘  │
                         └───────────────────────────────────┘
```

---

## Functional Requirements

### Stage 1: Sign-up (F-01)

**FR-SIGNUP-001**: Email Registration
When the user submits email and password on SignUpScreen,
the system shall create a Supabase Auth account and emit `AUTH_SUCCESS`.

**FR-SIGNUP-002**: OAuth Registration
When the user clicks a social provider button (Google, GitHub, Discord),
the system shall initiate Supabase OAuth flow and emit `AUTH_SUCCESS` on callback.

**FR-SIGNUP-003**: Existing Session
When a user with an existing valid session loads the app,
the system shall skip SIGNUP and hydrate to the correct stage from their profile.

**FR-SIGNUP-004**: Glitch Welcome
While the SignUpScreen is mounted,
the system shall render the app title with a CSS glitch animation cycling every 3 seconds.

### Stage 2: AI Interview (F-02)

**FR-INTERVIEW-001**: Structured Interview
While the journey stage is `AI_INTERVIEW`,
the system shall present a sequential AI-driven interview with a minimum of 4 questions.

**FR-INTERVIEW-002**: Question Categories
The system shall ask questions in this order:
1. Name (free text) — "What do they call you, Hunter?"
2. Occupation (free text with category detection) — drives Job Path options
3. Focus Areas (multi-select, max 3) — drives quest tag generation
4. Archetype (single-select: Power / Wealth / Ascension) — drives aesthetic + tone

**FR-INTERVIEW-003**: AI Probing
Where the AI Warden feature is active, when the user answers a question,
the system shall generate one follow-up probe before advancing to the next question.

**FR-INTERVIEW-004**: Interview Persistence
When the user completes all interview questions,
the system shall persist `{ name, occupation, category, focusAreas, archetype }` to Supabase
and set `profile.interview_complete = true` and emit `INTERVIEW_DONE`.

**FR-INTERVIEW-005**: Partial Save
While the interview is in progress, when the user completes any question,
the system shall save the partial answer to Supabase (crash-resumable).

### Stage 3: Avatar Creation (F-03, F-06)

**FR-AVATAR-001**: Sigil Selection
While the journey stage is `AVATAR_CREATE`,
the system shall present three sigil choices (Blade, Wolf, Crown) as animated neon cards.

**FR-AVATAR-002**: Appearance Layers (6-Layer CSS/SVG System)
When a sigil is selected,
the system shall reveal appearance customization with a 6-layer modular SVG hierarchy:
Layer 1: Environment (background aura), Layer 2: Clothes, Layer 3: Head,
Layer 4: Eyes, Layer 5: Mouth, Layer 6: Weapons.
Each layer renders as an SVG component with CSS color variables driven by archetype selection.

**FR-AVATAR-003**: Job Path Assignment
When appearance is confirmed,
the system shall present 3 Job Paths derived from `profile.category` (occupation-based),
each showing name, vibe description, and XP multiplier preview.

**FR-AVATAR-004**: Avatar Save
When the user confirms their Job Path selection,
the system shall persist `{ sigil, appearance, jobPath }` to Supabase,
set `profile.avatar_complete = true`, and emit `AVATAR_SAVED`.

### Stage 4: Quest Dashboard (F-04, F-05, F-08)

**FR-QUEST-001**: Daily Quest Generation (Hybrid Template + AI)
When the user enters the READY stage for the first time on a calendar day,
the system shall select 6 Mission Archetypes (from pool: Supply Run, Data Heist, Bounty Hunt, Recon Op, Dead Drop, System Purge) tagged to their focusAreas and category,
then pass each archetype to the AI layer (via Vercel AI SDK) to generate narrative flavor text, a creative title, and reward scaling based on user task data.

**FR-QUEST-002**: Quest Completion
While a quest is not completed, when the user marks it done,
the system shall award XP (modified by Job Path multiplier) and Gold, and animate a completion burst.

**FR-QUEST-003**: XP → Level → Rank
When XP changes,
the system shall recalculate level (`floor(xp / 250) + 1`) and rank (E/D/C/B/A/S thresholds).

**FR-QUEST-004**: Great Quest
When all 6 daily quests are completed,
the system shall unlock a Great Quest (boss tier, 3x XP reward).

**FR-QUEST-005**: D3 Scrollytelling Layout
While the dashboard is mounted,
the system shall render 4 scroll-linked nodes (see D3 Scrollytelling section below).

### Multi-Provider AI Layer (F-10, D-01)

**FR-AI-001**: Provider Abstraction
The system shall route AI calls through Vercel AI SDK's provider abstraction,
selecting the model per task type:
- Quest flavor generation → Gemini (high-context, fast)
- Interview probing / creative writing → Claude (nuanced, creative)
- Fallback → any available provider if primary is down

**FR-AI-002**: Mission Archetype Registry
The system shall maintain a registry of Mission Archetypes with fields:
`{ id, name, category_tags[], base_xp, base_gold, tier, prompt_template }`.
Archetypes: Supply Run, Data Heist, Bounty Hunt, Recon Op, Dead Drop, System Purge.

### Sound Design (F-13 — Minimal UI SFX)

**FR-SFX-001**: UI Sound Effects
Where sound is enabled (default: on), the system shall play:
- Terminal blip on button hover (< 50ms, low-fi sine wave)
- Mechanical click on `.cyber-neon-border` button press
- Completion chime on quest mark-done (ascending 3-note)
- Glitch burst SFX on rank-up and error states
- Subtle ambient hum loop on Quest Dashboard (volume: 0.05, looped)

**FR-SFX-002**: Sound Toggle
When the user clicks the sound toggle in System HUD,
the system shall mute/unmute all SFX and persist the preference to localStorage.

**FR-SFX-003**: Audio Implementation
The system shall use the Web Audio API with pre-decoded AudioBuffers (no `<audio>` tags).
Total SFX bundle size shall not exceed 200KB.

---

## D3.js Scrollytelling Specification (F-08)

### Concept

The dashboard is NOT a traditional page. It is a vertical scroll-driven experience where each section (node) translates into view as the user scrolls. D3 maps `scrollY` to `translateY` for each node using linear scales.

### Node Definitions

| Node | Component | scrollY Entry | scrollY Exit | Behavior |
|------|-----------|---------------|--------------|----------|
| 0 | **System HUD** | 0 | 400 | Fixed header — rank badge, level bar, gold counter. Fades to compact mode after 400px. |
| 1 | **Quest Board** | 100 | 1200 | Primary interaction zone. Quest cards translate up from below. Cards stagger by 80ms each. |
| 2 | **Character Panel** | 900 | 2000 | Avatar display, stats, equipped items. Parallax at 0.6x scroll rate. |
| 3 | **AI Warden Chat** | 1600 | 2600 | Chat interface slides in from right edge. Sticky within its scroll range. |

### D3 Scale Logic + Scrollama Integration

**Scrollama** handles intersection-based triggers (node enters/exits viewport).
**D3 scaleLinear** handles continuous transform interpolation within each trigger range.

```typescript
import { scaleLinear } from 'd3';
import scrollama from 'scrollama';

// ── D3: Continuous transform interpolation ────────────────────────
interface ScrollNode {
  id: string;
  entryY: number;    // scrollY when node begins entering
  exitY: number;     // scrollY when node finishes exiting
  element: HTMLElement;
}

function createNodeScale(node: ScrollNode) {
  // Maps scrollY → translateY (starts at 100vh offscreen, settles at 0, exits at -100vh)
  return scaleLinear()
    .domain([node.entryY, node.entryY + 300, node.exitY - 300, node.exitY])
    .range([window.innerHeight, 0, 0, -window.innerHeight])
    .clamp(true);
}

// On scroll tick (requestAnimationFrame-throttled):
function onScroll(scrollY: number, nodes: ScrollNode[]) {
  nodes.forEach(node => {
    const scale = createNodeScale(node);
    const y = scale(scrollY);
    const opacity = y === 0 ? 1 : Math.max(0, 1 - Math.abs(y) / window.innerHeight);
    node.element.style.transform = `translate3d(0, ${y}px, 0)`;
    node.element.style.opacity = String(opacity);
  });
}

// ── Scrollama: Trigger-based events ───────────────────────────────
const scroller = scrollama();
scroller
  .setup({
    step: '[data-node]',       // each scroll node is a step
    offset: 0.5,               // trigger at 50% viewport
    progress: true,            // fire onStepProgress for D3 interpolation
  })
  .onStepEnter(({ element, index, direction }) => {
    element.classList.add('node-active');
    // Trigger node-specific entrance animations (e.g., quest card stagger)
  })
  .onStepExit(({ element, index, direction }) => {
    element.classList.remove('node-active');
  })
  .onStepProgress(({ element, progress }) => {
    // Scrollama fires progress [0→1] per step — feed to D3 scale for fine transforms
  });
```

### Scroll Container Structure

```
<div class="scroll-container" style="height: 2600px">   ← total scroll height
  <div class="viewport" style="position: sticky; top: 0; height: 100vh; overflow: hidden">
    <SystemHUD   data-node="0" />    ← positioned absolute, transformed by D3
    <QuestBoard  data-node="1" />
    <CharPanel   data-node="2" />
    <WardenChat  data-node="3" />
  </div>
</div>
```

### Interaction with State Machine

While the journey stage is NOT `READY`, the scroll container is disabled — the onboarding screens (SIGNUP, AI_INTERVIEW, AVATAR_CREATE) are full-viewport overlays with no scroll behavior.

---

## Night City Cyberpunk Aesthetic (F-07)

### Design Tokens

```css
:root {
  /* Void backgrounds */
  --nc-bg-primary:    #030008;     /* near-black with blue tint */
  --nc-bg-surface:    #0a0a14;     /* card/panel backgrounds */
  --nc-bg-elevated:   #12121e;     /* hover/active surfaces */

  /* Neon palette */
  --nc-neon-cyan:     #00f0ff;     /* primary accent */
  --nc-neon-magenta:  #ff00aa;     /* secondary accent */
  --nc-neon-gold:     #ffd700;     /* XP / rewards */
  --nc-neon-red:      #ff2040;     /* danger / penalty */
  --nc-neon-green:    #00ff88;     /* success / completion */

  /* Text */
  --nc-text-primary:  #e0e0ff;
  --nc-text-muted:    #6a6a8a;
  --nc-text-glow:     0 0 8px var(--nc-neon-cyan);

  /* Borders */
  --nc-border-dim:    rgba(0, 240, 255, 0.15);
  --nc-border-glow:   rgba(0, 240, 255, 0.6);
}
```

### .cyber-neon-border

```css
.cyber-neon-border {
  border: 1px solid var(--nc-border-dim);
  box-shadow:
    inset 0 0 12px rgba(0, 240, 255, 0.05),
    0 0 8px  rgba(0, 240, 255, 0.15),
    0 0 24px rgba(0, 240, 255, 0.08);
  transition: box-shadow 0.3s ease, border-color 0.3s ease;
}

.cyber-neon-border:hover,
.cyber-neon-border:focus-within {
  border-color: var(--nc-border-glow);
  box-shadow:
    inset 0 0 20px rgba(0, 240, 255, 0.1),
    0 0 16px rgba(0, 240, 255, 0.3),
    0 0 48px rgba(0, 240, 255, 0.15);
}
```

### CSS Glitch Effect (clip-path ghost layers)

```css
.glitch {
  position: relative;
  /* The visible text/content lives here */
}

.glitch::before,
.glitch::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

/* Cyan ghost — shifts left */
.glitch::before {
  color: var(--nc-neon-cyan);
  clip-path: inset(0 0 65% 0);           /* top slice */
  transform: translate(-2px, -1px);
  animation: glitch-cyan 3s infinite steps(2, jump-none);
}

/* Magenta ghost — shifts right */
.glitch::after {
  color: var(--nc-neon-magenta);
  clip-path: inset(60% 0 0 0);           /* bottom slice */
  transform: translate(2px, 1px);
  animation: glitch-magenta 3s infinite steps(2, jump-none);
}

@keyframes glitch-cyan {
  0%, 90%, 100% { clip-path: inset(0 0 65% 0); transform: translate(-2px, -1px); }
  92%           { clip-path: inset(10% 0 40% 0); transform: translate(-4px, 0); }
  95%           { clip-path: inset(50% 0 20% 0); transform: translate(2px, -2px); }
}

@keyframes glitch-magenta {
  0%, 88%, 100% { clip-path: inset(60% 0 0 0); transform: translate(2px, 1px); }
  91%           { clip-path: inset(30% 0 30% 0); transform: translate(3px, 0); }
  94%           { clip-path: inset(5% 0 70% 0); transform: translate(-3px, 2px); }
}
```

**Usage:** Any element with class `glitch` and `data-text="..."` attribute gets the effect. Apply to: app title on SignUpScreen, rank-up toast text, section headers on first entry.

---

## Non-Functional Requirements

### Performance
- Initial page load (LCP): < 2.5s on 4G
- State machine hydration: < 200ms (single Supabase query)
- D3 scroll handler: locked to `requestAnimationFrame`, no layout thrashing
- Quest generation (AI): < 3s with streaming UI feedback

### Security
- Supabase RLS: users can only read/write their own profile and save data
- No client-side game state authority — XP/Gold/Level computed server-side on quest completion
- OAuth tokens never stored in localStorage (Supabase SSR cookies only)
- All AI prompts sanitized for injection (no user text interpolated into system prompts)

### Accessibility
- Glitch animations respect `prefers-reduced-motion` — disable `::before`/`::after` layers
- Neon borders maintain WCAG AA contrast (4.5:1) against `--nc-bg-primary`
- Scroll nodes are keyboard-navigable via skip links

---

## Acceptance Criteria

### AC-001: Fresh User Onboarding (Happy Path)
Given a new user with no account,
When they visit the app, complete sign-up, answer all interview questions, build their avatar, and select a Job Path,
Then they land on the Quest Dashboard with 6 generated quests, their character stats visible, and the scroll container active.

### AC-002: State Machine Resume
Given a user who completed AI Interview but closed the browser before Avatar Creation,
When they return and authenticate,
Then they resume at the Avatar Creation screen with interview answers preserved.

### AC-003: Glitch Effect Rendering
Given any element with class `glitch` and a `data-text` attribute,
When the element is visible in the viewport,
Then cyan and magenta ghost layers animate on a 3-second cycle using clip-path only (no JavaScript).

### AC-004: Glitch Reduced Motion
Given a user with `prefers-reduced-motion: reduce` enabled,
When glitch elements render,
Then `::before` and `::after` pseudo-elements have `animation: none` and `opacity: 0`.

### AC-005: D3 Scrollytelling Node Entry
Given the user is on the Quest Dashboard,
When they scroll past the `entryY` threshold for Node 1 (Quest Board),
Then the Quest Board translates from `100vh` to `0` over 300px of scroll, with opacity fading from 0 to 1.

### AC-006: D3 Scroll Performance
Given the dashboard is rendering all 4 scroll nodes,
When the user scrolls continuously,
Then the frame rate stays above 55fps with no layout shifts (transforms and opacity only).

### AC-007: Quest Completion XP Flow
Given a user with Job Path "Systems Mage" (deepwork: 1.5x multiplier),
When they complete a deepwork-tagged quest worth 50 base XP,
Then they receive 75 XP, their level and rank update immediately, and a completion animation plays.

### AC-008: Auth Failure on Sign-up
Given invalid credentials or a network error during sign-up,
When the auth call fails,
Then the system displays an error message in a neon-red `.cyber-neon-border` container and does NOT advance the state machine.

### AC-009: Interview Partial Save
Given a user mid-interview who has answered 2 of 4 questions,
When their browser crashes,
Then on return, the interview resumes at question 3 with answers 1-2 preserved.

### AC-010: Neon Border Hover
Given any element with `.cyber-neon-border`,
When the user hovers or focuses within it,
Then the border transitions from dim (0.15 opacity) to glow (0.6 opacity) over 300ms.

### AC-011: Hybrid Quest Generation
Given a user with category "developer" and focus areas ["backend", "fitness", "reading"],
When daily quests are generated,
Then 6 quests appear, each based on a Mission Archetype template,
And each has an AI-generated title and flavor text that references the user's actual focus areas,
And the quest tag distribution covers at least 2 of 3 focus areas.

### AC-012: Multi-Provider Fallback
Given the primary AI provider (Gemini) is returning 500 errors,
When the system attempts quest flavor generation,
Then it falls back to Claude within 2 seconds and completes generation without user-visible error.

### AC-013: Avatar 6-Layer Render
Given a user has selected options for all 6 SVG layers,
When the AvatarPreview renders,
Then all 6 layers stack in correct z-order (Environment lowest, Weapons highest),
And colors reflect the user's archetype selection via CSS custom properties.

### AC-014: Sound Toggle
Given a user on the Quest Dashboard with sound enabled,
When they click the sound toggle in System HUD,
Then all SFX stop immediately, the ambient hum fades out over 200ms,
And the muted state persists across page reloads.

### AC-015: SFX on Quest Complete
Given sound is enabled and a user marks a quest as done,
When the completion animation fires,
Then a 3-note ascending chime plays within 50ms of the click,
And the chime does not overlap if multiple quests are completed rapidly (debounce 300ms).

---

## Error Handling

| Error Condition | Stage | User Message | Visual Treatment |
|-----------------|-------|--------------|------------------|
| Auth provider unreachable | SIGNUP | "Connection lost. Retry?" | Red neon border pulse on form |
| Invalid email format | SIGNUP | "Invalid email format" | Inline field error, red glow |
| AI interview API timeout | AI_INTERVIEW | "System interference... retrying" | Glitch intensifies, auto-retry 3x |
| Interview answer too short | AI_INTERVIEW | "The System requires more data, Hunter" | Magenta border flash on input |
| Avatar save fails | AVATAR_CREATE | "Data corruption detected. Retry?" | Screen-wide glitch burst |
| Quest generation fails | READY | "Quest feed disrupted. Generating backup..." | Fallback to template quests, retry in background |
| Supabase RLS violation | Any | "Access denied" (generic) | Log full error server-side, show nothing exploitable |
| D3 scroll node missing DOM ref | READY | (silent) | Node excluded from scroll cycle, console.warn |

---

## Implementation TODO

### Infrastructure
- [ ] Initialize new Next.js 15 project (App Router, React 19, Tailwind 4)
- [ ] Install core deps: `zustand`, `d3`, `scrollama`, `ai`, `@ai-sdk/google`, `@ai-sdk/anthropic`, `lucide-react`
- [ ] Configure Supabase project (Auth + Database)
- [ ] Create `profiles` table: `id, user_id, name, occupation, category, focus_areas, archetype, sigil, appearance, job_path, interview_complete, avatar_complete, onboarding_complete, xp, gold, level, rank`
- [ ] Create `quests` table: `id, user_id, day_key, archetype_id, title, flavor, xp, gold, tag, tier, completed, completed_at`
- [ ] Write Supabase RLS policies (user can only access own rows across all tables)
- [ ] Set up Zustand store with `journeySlice`, `gameSlice`, and `audioSlice`

### Stage 1: Sign-up
- [ ] Create `/app/(auth)/signup/page.tsx` — email + OAuth buttons
- [ ] Create `/app/(auth)/login/page.tsx` — returning user login
- [ ] Wire Supabase Auth (SSR cookies via `@supabase/ssr`)
- [ ] Middleware: redirect authenticated users to journey hydration

### Stage 2: AI Interview
- [ ] Create `/app/(onboarding)/interview/page.tsx`
- [ ] Build `InterviewScreen` component with sequential question flow
- [ ] Create `/app/api/interview/route.ts` — AI probing endpoint
- [ ] Implement partial-save on each question answer
- [ ] Occupation → category detection (reuse v1 `categorizeOccupation`)

### Stage 3: Avatar Creation
- [ ] Create `/app/(onboarding)/avatar/page.tsx`
- [ ] Build `SigilPicker` component (3 animated neon cards)
- [ ] Build `AppearancePicker` component (base/face/outfit layers)
- [ ] Build `JobPathPicker` component (3 paths from category)
- [ ] Persist avatar + job path to Supabase on confirm

### Stage 4: Quest Dashboard
- [ ] Create `/app/(game)/dashboard/page.tsx`
- [ ] Build `ScrollContainer` with D3 scroll logic
- [ ] Build `SystemHUD` (Node 0) — rank badge, XP bar, gold
- [ ] Build `QuestBoard` (Node 1) — daily quest cards
- [ ] Build `CharacterPanel` (Node 2) — avatar, stats, equipment
- [ ] Build `WardenChat` (Node 3) — AI chat interface
- [ ] Create `/app/api/quests/generate/route.ts` — daily quest generation
- [ ] Create `/app/api/quests/complete/route.ts` — server-side XP computation

### Aesthetic
- [ ] Create `/app/globals.css` with Night City design tokens
- [ ] Implement `.cyber-neon-border` utility class
- [ ] Implement `.glitch` effect with `::before`/`::after` ghost layers
- [ ] Add `prefers-reduced-motion` media query overrides
- [ ] Choose and apply cyberpunk font (e.g., Rajdhani, Orbitron, or Share Tech Mono)

### State Machine
- [ ] Create `src/stores/journeyStore.ts` (Zustand)
- [ ] Implement `hydrate()` — derive stage from profile on load
- [ ] Implement `advance()` — transition + side effects
- [ ] Wire journey store to App Router layout (redirect by stage)

### AI Layer
- [ ] Configure Vercel AI SDK with multi-provider (Gemini + Claude)
- [ ] Create provider router: task type → model selection
- [ ] Create `/app/api/ai/route.ts` — unified AI endpoint with provider fallback
- [ ] Build Mission Archetype registry (`src/lib/game/archetypes.ts`)
- [ ] Define 6 archetypes: Supply Run, Data Heist, Bounty Hunt, Recon Op, Dead Drop, System Purge

### Sound Design
- [ ] Create `src/lib/audio/sfx.ts` — Web Audio API manager
- [ ] Source/generate 5 SFX samples (blip, click, chime, burst, hum) — total < 200KB
- [ ] Wire SFX triggers to UI events (hover, click, quest complete, rank up)
- [ ] Add sound toggle to System HUD, persist preference to localStorage
- [ ] Ensure `prefers-reduced-motion` also disables ambient hum

### Avatar SVG System
- [ ] Design 6-layer SVG component hierarchy (Environment → Clothes → Head → Eyes → Mouth → Weapons)
- [ ] Create base SVG templates for each layer (minimum 3 variants per layer = 729 combinations)
- [ ] Wire layer selection to CSS custom properties for archetype-driven coloring
- [ ] Build `AvatarPreview` composite component (stacks all 6 layers)

### Testing
- [ ] Unit: state machine transitions (all paths + edge cases)
- [ ] Unit: D3 scale functions (entry/exit/clamp)
- [ ] Unit: Mission Archetype selection logic
- [ ] Unit: AI provider routing and fallback
- [ ] Integration: sign-up → interview → avatar → dashboard E2E
- [ ] Visual: glitch effect renders on Chromium + Firefox + Safari
- [ ] Visual: 6-layer SVG avatar renders correctly across layer combinations
- [ ] Performance: scroll handler stays < 16ms per frame
- [ ] Audio: SFX play/mute toggle works, no audio on reduced-motion

---

## Out of Scope (v2.0 MVP)

- Mobile-native app (PWA acceptable, native iOS/Android is not v2.0)
- Multiplayer / social features (leaderboards, guilds)
- Spline 3D character (replaced by 2D avatar system in v2.0 — revisit in v2.1)
- Payment / monetization
- Push notifications
- Offline mode (requires network for AI + Supabase)

---

## Resolved Decisions

| # | Decision | Resolution | Rationale |
|---|----------|------------|-----------|
| D-01 | AI Provider | **Multi-provider via Vercel AI SDK abstraction** | Avoids vendor lock-in. Gemini for high-context data processing, Claude for creative mission writing. |
| D-02 | Quest Generation | **Template + AI flavor (hybrid)** | Handcrafted "Mission Archetypes" (Supply Run, Data Heist, Bounty Hunt) as backbone; AI generates narrative flavor, titles, and rewards from user task data. Prevents illogical quests and repetitive loops. |
| D-03 | Avatar Art | **CSS/SVG modular layers** | 6-layer hierarchy (Environment, Clothes, Head, Eyes, Mouth, Weapons). Resolution-independent, performance-friendly, billions of unique combinations without asset bloat. |
| D-04 | Scrollytelling | **D3 scaleLinear + Scrollama.js** | D3 for precise scroll-to-transform math, Scrollama for scroll-to-trigger intersection patterns. Industry standard for scrollytelling at 60fps. |
| D-05 | Sound Design | **Minimal UI SFX** | Low-fidelity terminal blips, subtle background hum, mechanical click sounds on neon buttons. Enhances cyber-noir immersion without complex audio engine. |

## Open Questions

None — all architectural decisions resolved. Ready for `/architecture-designer`.
