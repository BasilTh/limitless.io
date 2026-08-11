import { create } from "zustand";
import type { Quest, Rank } from "@/lib/game/types";

// ── Game State ────────────────────────────────────────────────────────────

interface GameState {
  // Core stats
  xp: number;
  gold: number;
  level: number;
  rank: Rank;

  // Quests
  dailyQuests: Quest[];
  greatQuest: Quest | null;

  // Penalty system
  penaltyActive: boolean;
  failureDays: number;
  decayActive: boolean;
  rusted: boolean;

  // Day tracking
  lastDayKey: string;

  // Actions
  setStats: (stats: { xp: number; gold: number; level: number; rank: Rank }) => void;
  setQuests: (quests: Quest[]) => void;
  setGreatQuest: (quest: Quest | null) => void;
  completeQuest: (questId: string, awardedXp: number, awardedGold: number, newLevel: number, newRank: Rank) => void;
  setPenalty: (active: boolean) => void;
  setLastDayKey: (key: string) => void;
  reset: () => void;
}

const INITIAL: Pick<GameState, "xp" | "gold" | "level" | "rank" | "dailyQuests" | "greatQuest" | "penaltyActive" | "failureDays" | "decayActive" | "rusted" | "lastDayKey"> = {
  xp: 0,
  gold: 0,
  level: 1,
  rank: "E",
  dailyQuests: [],
  greatQuest: null,
  penaltyActive: false,
  failureDays: 0,
  decayActive: false,
  rusted: false,
  lastDayKey: "",
};

export const useGameStore = create<GameState>((set) => ({
  ...INITIAL,

  setStats: ({ xp, gold, level, rank }) => set({ xp, gold, level, rank }),

  setQuests: (quests) => set({ dailyQuests: quests }),

  setGreatQuest: (quest) => set({ greatQuest: quest }),

  completeQuest: (questId, awardedXp, awardedGold, newLevel, newRank) =>
    set((state) => ({
      dailyQuests: state.dailyQuests.map((q) =>
        q.id === questId ? { ...q, completed: true } : q
      ),
      xp: state.xp + awardedXp,
      gold: state.gold + awardedGold,
      level: newLevel,
      rank: newRank,
    })),

  setPenalty: (active) => set({ penaltyActive: active }),

  setLastDayKey: (key) => set({ lastDayKey: key }),

  reset: () => set(INITIAL),
}));
