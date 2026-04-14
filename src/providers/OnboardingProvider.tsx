"use client";

/**
 * OnboardingProvider
 *
 * Client Component. Sits just inside the root layout and has one job:
 * hydrate the journeyStore from the live Supabase session on every mount,
 * then keep it in sync as the auth state changes (sign-in / sign-out).
 *
 * Why here and not in a Server Component:
 *   - journeyStore is Zustand (client-only).
 *   - We need onAuthStateChange to keep the store live without a full
 *     page reload after Supabase confirms a magic-link or OAuth callback.
 *
 * The initial hydration fetch is intentionally minimal — only the three
 * boolean flags needed by JourneyHydrationProfile are selected.
 */

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useJourneyStore } from "@/stores/journeyStore";
import type { JourneyHydrationProfile } from "@/lib/game/types";

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const hydrate = useJourneyStore((s) => s.hydrate);
  const reset = useJourneyStore((s) => s.reset);

  useEffect(() => {
    const supabase = createClient();

    /** Fetch profile flags and hydrate the journey FSM. */
    async function syncProfile(userId: string) {
      const { data } = await supabase
        .from("profiles")
        .select("interview_complete, avatar_complete, onboarding_complete")
        .eq("user_id", userId)
        .single<JourneyHydrationProfile>();

      // `data` is null if the trigger hasn't fired yet (race on first sign-up).
      // hydrate(null) gracefully falls back to SIGNUP stage.
      hydrate(data);
    }

    // ── Initial session check ──────────────────────────────────────────
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        syncProfile(user.id);
      } else {
        hydrate(null);
      }
    });

    // ── Auth state subscription ────────────────────────────────────────
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        syncProfile(session.user.id);
      } else if (event === "SIGNED_OUT") {
        reset();
      }
    });

    return () => subscription.unsubscribe();
  }, [hydrate, reset]);

  return <>{children}</>;
}
