// ── Game Types ────────────────────────────────────────────────────────────────

export type FocusArea = string;

export type AvatarSigil = "blade" | "wolf" | "crown";

export type UserProfile = {
  accepted: boolean;
  avatarName: string;
  avatarSigil: AvatarSigil;
  age: string;
  occupation: string;
  focusAreas: FocusArea[];
  category: "interior_design" | "developer" | "student" | "generic";
  awakeningDone?: boolean;
  appearance?: {
    base: string;
    face: string;
    outfit: string;
  };
};

export type QuestTag =
  | "focus_1" | "focus_2" | "focus_3"
  | "drafting" | "creative" | "technical"
  | "fitness" | "admin" | "deepwork"
  | "penalty" | "great";

export type Quest = {
  id: string;
  title: string;
  xp: number;
  gold: number;
  completed: boolean;
  tag: QuestTag;
  tier?: "common" | "elite" | "boss";
};

export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

export type Item = {
  id: string;
  name: string;
  rarity: Rarity;
  cost: number;
  slot: "Weapon" | "Armor" | "Trinket";
  desc: string;
};

export type PathId =
  | "grand_architect" | "ethereal_stylist" | "iron_visionary"
  | "systems_mage" | "debug_paladin" | "balance_ranger"
  | "scholar_savant" | "steady_grinder" | "life_alchemist";

export type JobPath = {
  id: PathId;
  name: string;
  vibe: string;
  multipliers: Partial<Record<QuestTag, number>>;
};

export type SaveState = {
  v: number;
  createdAt: number;
  profile?: UserProfile;
  xp: number;
  gold: number;
  level: number;
  lastDayKey: string;
  dailyQuests: Quest[];
  penaltyActive: boolean;
  penaltyQuest?: Quest;
  failureDays: number;
  decayActive: boolean;
  rusted: boolean;
  pathUnlocked: boolean;
  selectedPath?: JobPath;
  inventory: { ownedIds: string[]; equipped: Partial<Record<Item["slot"], string>> };
  greatQuest?: Quest;
};

export type SectionId = "quests" | "shop" | "character" | "system";
