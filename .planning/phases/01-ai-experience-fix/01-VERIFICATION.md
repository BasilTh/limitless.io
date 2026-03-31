---
phase: 01-ai-experience-fix
verified: 2026-03-31T11:00:00Z
status: passed
score: 5/5 must-haves verified
gaps: []
human_verification:
  - test: "Onboarding visual artifact check"
    expected: "During the interview stage, multiple system messages appear — only the last one has a blinking purple cursor. All prior messages are static."
    why_human: "Requires triggering the full onboarding flow in a browser and visually inspecting cursor behavior across multiple chatLog entries."
  - test: "SYSTEM PROCESSING... appears and disappears in chat panel"
    expected: "Sending a chat message causes SYSTEM PROCESSING... with blinking cursor to appear immediately, then vanish when the AI response arrives."
    why_human: "Requires a live Groq API key and network call to observe the loading/unloading lifecycle."
  - test: "Purple focus ring on keyboard Tab navigation"
    expected: "Tab-focusing the avatar name input and the chat input each show a visible purple ring (no browser-default outline, the ring-purple-500/60 ring appears)."
    why_human: "CSS rendering of focus-visible rings requires a real browser — cannot be verified by static analysis."
  - test: "Sidebar aria-label screen reader check"
    expected: "Screen reader (NVDA/VoiceOver) announces 'Dashboard', 'Armory', 'Character', 'System' when focused on each sidebar button."
    why_human: "Screen reader output requires an assistive technology tool running in a real browser."
---

# Phase 1: AI Experience Fix — Verification Report

**Phase Goal:** Eliminate known AI/UX bugs and add missing polish that makes the app feel unfinished
**Verified:** 2026-03-31T11:00:00Z
**Status:** passed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths (Success Criteria from ROADMAP.md)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Chat panel shows "SYSTEM PROCESSING..." with blinking cursor while any Groq call is in-flight | VERIFIED | `aiThinking > 0 &&` block at line 1072, renders `<span className="system-typed">SYSTEM PROCESSING...</span>` |
| 2 | Only the most recently received system message has the blinking cursor — all prior messages are static | VERIFIED | Line 1069: `m.from === "system" && m.id === lastSystemMsgId ? "system-typed" : ""` — `lastSystemMsgId` useMemo at line 473 scans chatLog from end |
| 3 | Onboarding flows through challenge → avatar → interview → done with no visual artifacts | VERIFIED (programmatic) | Dual fix: cursor restricted to `lastSystemMsgId` (SC2) + SYSTEM PROCESSING rendered outside chatLog.map so it never pollutes history. Human check needed for visual confirmation. |
| 4 | Both text inputs show a visible purple focus ring on keyboard focus | VERIFIED | Line 810 (avatar input) and line 1087 (chat input): `focus-visible:ring-1 focus-visible:ring-purple-500/60` present; `outline-none` absent from both |
| 5 | Sidebar nav buttons have aria-label attributes readable by screen readers | VERIFIED | Line 1042: `aria-label={label}` on every sidebar button in NAV_ITEMS.map; `disabled={isDisabled}` also added for proper a11y state |

**Score:** 5/5 truths verified

---

### Required Artifacts

| Artifact | Expected | Level 1 (Exists) | Level 2 (Substantive) | Level 3 (Wired) | Status |
|----------|----------|------------------|-----------------------|-----------------|--------|
| `src/app/page.tsx` | Conditional system-typed on last system message only | FOUND | Contains `lastSystemMsgId` useMemo + conditional className — not a stub | Used in chatLog.map render at line 1069 | VERIFIED |
| `src/app/page.tsx` | `aiThinking` counter state + SYSTEM PROCESSING placeholder | FOUND | `useState(0)` at line 289, `startThinking`/`stopThinking` at lines 290-291, render block at lines 1072-1077 | All 4 Groq call sites wired (lines 565, 592, 614, 636) | VERIFIED |
| `src/app/page.tsx` | Focus ring classes on inputs, aria-labels on sidebar buttons, Escape key handler | FOUND | `focus-visible:ring-1 focus-visible:ring-purple-500/60` on both inputs; `aria-label={label}` on sidebar buttons; `handleKeyDown` useEffect at lines 408-434 | Classes rendered in JSX; aria-label in NAV_ITEMS.map; useEffect active when contract modal visible | VERIFIED |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `chatLog.map` render block | `system-typed` CSS class | `m.from === "system" && m.id === lastSystemMsgId` conditional | WIRED | Line 1069 — pattern `system-typed` present with correct compound conditional |
| `callAgent` | `aiThinking` state | `startThinking()` before fetch, `stopThinking()` in `finally` | WIRED | Lines 565, 586 — try/finally pattern confirmed |
| `callQuestmaster` | `aiThinking` state | `startThinking()` / `finally { stopThinking() }` | WIRED | Lines 592, 610 |
| `callWarden` | `aiThinking` state | `startThinking()` / `finally { stopThinking() }` | WIRED | Lines 614, 630 |
| `callCatalyst` | `aiThinking` state | `startThinking()` / `finally { stopThinking() }` | WIRED | Lines 636, 657 |
| `aiThinking > 0` | SYSTEM PROCESSING... render | Conditional JSX outside `chatLog.map` | WIRED | Lines 1072-1077 — not in chatLog, auto-vanishes when counter reaches 0 |
| `input` elements (avatar + chat) | `focus-visible:ring` CSS | Tailwind class replacing `outline-none` | WIRED | Lines 810, 1087 — `outline-none` absent, ring classes present |
| Sidebar button elements | `aria-label` attribute | `aria-label={label}` prop on button JSX | WIRED | Line 1042 — label destructured from NAV_ITEMS, applied as aria-label |

---

### Data-Flow Trace (Level 4)

The dynamically rendered elements (SYSTEM PROCESSING..., system-typed cursor, focus rings, aria-labels) are controlled by reactive state, not static data. Level 4 applies to the aiThinking counter:

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| SYSTEM PROCESSING... block | `aiThinking` (number) | Incremented by `startThinking()` on real `fetch('/api/agent', ...)` calls at all 4 Groq call sites | Yes — counter tied to live fetch calls, not hardcoded | FLOWING |
| cursor class on last message | `lastSystemMsgId` | `useMemo` scanning live `chatLog` state array | Yes — derived from real chatLog mutations via `systemSay` | FLOWING |

---

### Behavioral Spot-Checks

The app requires a running Next.js server and live Groq API key. Static structural checks are used instead.

| Behavior | Check | Result | Status |
|----------|-------|--------|--------|
| `aiThinking` is a counter, not boolean | `grep "useState(0)"` in page.tsx | Found at line 289 | PASS |
| All 4 Groq call sites use `startThinking` | `grep "startThinking"` count | 4 occurrences: lines 565, 592, 614, 636 | PASS |
| All 4 Groq call sites use `stopThinking` in finally | `grep "stopThinking"` in finally blocks | 4 occurrences: lines 586, 610, 630, 657 | PASS |
| `outline-none` removed from both inputs | `grep "outline-none"` in page.tsx | Zero matches | PASS |
| Both inputs have ring classes | `grep "focus-visible:ring"` count | 2 occurrences: lines 810, 1087 | PASS |
| `aria-label` on sidebar buttons | `grep "aria-label={label}"` | Found at line 1042 | PASS |
| `lastSystemMsgId` useMemo present | `grep "lastSystemMsgId"` | Lines 473 (definition) and 1069 (usage) | PASS |
| Escape key handler present | `grep "e.key === \"Escape\""` | Found at line 414 in useEffect | PASS |

---

### Requirements Coverage

| Requirement | Source Plan | Description | Code Status | REQUIREMENTS.md Status | Notes |
|-------------|-------------|-------------|-------------|------------------------|-------|
| AI-01 | 01-02 | Loading/thinking state visible in chat panel while Groq fetch is in-flight | IMPLEMENTED — `aiThinking > 0` block at line 1072 | `[ ]` — still marked Pending | REQUIREMENTS.md traceability table not updated; code is complete |
| AI-02 | 01-01 | Typing cursor animation shows only on the most recent system message | IMPLEMENTED — `lastSystemMsgId` conditional at line 1069 | `[x]` — marked Complete | Consistent |
| AI-03 | 01-01 | Onboarding interview progresses cleanly without display artifacts | IMPLEMENTED — cursor fix prevents all-cursors artifact | `[x]` — marked Complete | Consistent |
| AI-04 | 01-02 | Quest flavor text loads asynchronously without blocking quest render | IMPLEMENTED — `callQuestmaster` uses `startThinking`/`stopThinking`, `setQuestFlavors` called async after fetch | `[ ]` — still marked Pending | REQUIREMENTS.md traceability table not updated; code is complete |
| MECH-03 | 01-02 | AI chat panel shows "SYSTEM PROCESSING..." typed line during all AI fetch calls | IMPLEMENTED — all 4 call sites wired, SYSTEM PROCESSING... renders when `aiThinking > 0` | `[ ]` — still marked Pending | REQUIREMENTS.md traceability table not updated; code is complete |
| ARCH-04 | 01-03 | Keyboard focus rings visible on all interactive inputs | IMPLEMENTED — `focus-visible:ring-1 focus-visible:ring-purple-500/60` on both inputs, `outline-none` removed | `[x]` — marked Complete | Consistent |
| ARCH-05 | 01-03 | Sidebar icon buttons have aria-label attributes | IMPLEMENTED — `aria-label={label}` at line 1042, `disabled={isDisabled}` added | `[x]` — marked Complete | Consistent |

**Note on REQUIREMENTS.md status flags:** AI-01, AI-04, and MECH-03 are marked `[ ]` (Pending) in REQUIREMENTS.md despite being implemented in code. The traceability table at the bottom of REQUIREMENTS.md shows them as "Pending" for Phase 1. These should be updated to `[x]` / "Complete" to reflect actual implementation. This is a documentation discrepancy, not a code gap — the implementations are present and wired.

---

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/app/page.tsx` | 433 | `// eslint-disable-next-line react-hooks/exhaustive-deps` on contract modal useEffect | Info | `systemSay` is defined inside the component; the suppression is acknowledged in the plan. Low risk — the effect only runs when `showInitScreen` or `save.profile` changes. |

No blocker anti-patterns found. No TODO/FIXME/placeholder stubs. No `return null` hollow implementations. No hardcoded empty data flowing to rendered output.

---

### Human Verification Required

#### 1. Onboarding Visual Artifact Check

**Test:** Clear localStorage (or use a fresh browser profile). Load the app. Proceed through the full onboarding sequence: accept the contract → set avatar name/sigil → answer the three interview questions (age, occupation, three focus areas). During the interview stage, several system messages build up in the chat panel.
**Expected:** Only the LAST system message in the panel has a blinking purple cursor. All prior system messages are static text with no cursor.
**Why human:** Requires triggering live onboarding state machine in a browser; cannot be verified by grep.

#### 2. SYSTEM PROCESSING... Loading State

**Test:** With a valid GROQ_API_KEY set in `.env.local`, start `npm run dev`. Open the app (post-onboarding). Type a message in the chat input and submit.
**Expected:** "SYSTEM PROCESSING..." with a blinking purple cursor appears immediately in the chat panel while the Groq response is in-flight. It disappears when the actual response arrives.
**Why human:** Requires a live API call with real network latency to observe the loading/unloading lifecycle.

#### 3. Purple Focus Ring on Keyboard Navigation

**Test:** Open the app in a browser. Press Tab to navigate to the avatar name input (during onboarding) or the chat input (post-onboarding). Do not click — use keyboard Tab only.
**Expected:** A visible purple ring (`ring-purple-500/60`) appears around the focused input. No browser-default blue outline.
**Why human:** CSS `focus-visible` ring rendering must be observed in a real browser with keyboard navigation.

#### 4. Screen Reader Sidebar Labels

**Test:** Enable VoiceOver (macOS) or NVDA (Windows). Tab through the sidebar buttons.
**Expected:** Screen reader announces "Dashboard", "Armory", "Character", "System" for each button respectively.
**Why human:** Screen reader output requires assistive technology running in a live browser session.

---

### Gaps Summary

No gaps found. All 5 success criteria are verified in the codebase with substantive, wired implementations. The phase goal "eliminate known AI/UX bugs and add missing polish" is achieved:

- The blinking cursor bug is fixed (lastSystemMsgId useMemo + conditional class)
- The loading state void is filled (aiThinking counter + SYSTEM PROCESSING... render)
- Quest flavor text is non-blocking (callQuestmaster async with startThinking/stopThinking)
- Input accessibility is fixed (outline-none removed, focus-visible ring classes added)
- Sidebar accessibility is fixed (aria-label + disabled attributes on all 4 buttons)
- Contract modal keyboard dismissal added as a bonus fix (Escape key useEffect)

**Documentation follow-up (not a code gap):** REQUIREMENTS.md should have AI-01, AI-04, and MECH-03 updated from `[ ]` to `[x]` and their traceability table entries updated from "Pending" to "Complete."

---

_Verified: 2026-03-31T11:00:00Z_
_Verifier: Claude (gsd-verifier)_
