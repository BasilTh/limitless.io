import { create } from "zustand";

// ── Journey State Machine ─────────────────────────────────────────────────
// SIGNUP → AI_INTERVIEW → AVATAR_CREATE → READY
// Resumable: stage is derived from profile flags on hydration.

export type JourneyStage = "SIGNUP" | "AI_INTERVIEW" | "AVATAR_CREATE" | "READY";

export type JourneyEvent = "AUTH_SUCCESS" | "INTERVIEW_DONE" | "AVATAR_SAVED";

interface JourneyState {
  stage: JourneyStage;
  hydrated: boolean;
  advance: (event: JourneyEvent) => void;
  hydrate: (profile: {
    interview_complete: boolean;
    avatar_complete: boolean;
    onboarding_complete: boolean;
  } | null) => void;
  reset: () => void;
}

const TRANSITIONS: Record<JourneyStage, Partial<Record<JourneyEvent, JourneyStage>>> = {
  SIGNUP:         { AUTH_SUCCESS: "AI_INTERVIEW" },
  AI_INTERVIEW:   { INTERVIEW_DONE: "AVATAR_CREATE" },
  AVATAR_CREATE:  { AVATAR_SAVED: "READY" },
  READY:          {},
};

export const useJourneyStore = create<JourneyState>((set, get) => ({
  stage: "SIGNUP",
  hydrated: false,

  advance: (event) => {
    const { stage } = get();
    const next = TRANSITIONS[stage][event];
    if (next) {
      set({ stage: next });
    }
  },

  hydrate: (profile) => {
    if (!profile) {
      set({ stage: "SIGNUP", hydrated: true });
      return;
    }
    let stage: JourneyStage = "SIGNUP";
    if (profile.onboarding_complete) {
      stage = "READY";
    } else if (profile.avatar_complete) {
      stage = "READY";
    } else if (profile.interview_complete) {
      stage = "AVATAR_CREATE";
    } else {
      stage = "AI_INTERVIEW";
    }
    set({ stage, hydrated: true });
  },

  reset: () => set({ stage: "SIGNUP", hydrated: false }),
}));
