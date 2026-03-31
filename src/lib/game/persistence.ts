"use client";

import { createClient } from "@/lib/supabase/client";
import type { Quest, JobPath, SaveState } from "./types";
import { VERSION } from "./constants";

export async function dbLoad(): Promise<SaveState | null> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("game_state").select("*").eq("user_id", user.id).single();
  if (error || !data) return null;
  return {
    v: VERSION, createdAt: new Date(data.created_at).getTime(),
    xp: data.xp, gold: data.gold, level: data.level, lastDayKey: data.last_day_key,
    dailyQuests: (data.daily_quests as Quest[]) ?? [],
    penaltyActive: data.penalty_active, penaltyQuest: data.penalty_quest as Quest | undefined,
    failureDays: data.failure_days, decayActive: data.decay_active, rusted: data.rusted,
    greatQuest: data.great_quest as Quest | undefined,
    profile: data.profile as SaveState["profile"],
    pathUnlocked: data.path_unlocked, selectedPath: data.selected_path as JobPath | undefined,
    inventory: (data.inventory as SaveState["inventory"]) ?? { ownedIds: [], equipped: {} },
  };
}

export async function dbSave(state: SaveState): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("game_state").upsert({
    user_id: user.id, xp: state.xp, gold: state.gold, level: state.level,
    last_day_key: state.lastDayKey, daily_quests: state.dailyQuests,
    penalty_active: state.penaltyActive, penalty_quest: state.penaltyQuest ?? null,
    failure_days: state.failureDays, decay_active: state.decayActive, rusted: state.rusted,
    great_quest: state.greatQuest ?? null, profile: state.profile ?? null,
    path_unlocked: state.pathUnlocked, selected_path: state.selectedPath ?? null,
    inventory: state.inventory,
  }, { onConflict: "user_id" });
}
