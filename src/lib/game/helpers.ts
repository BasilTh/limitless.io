// ── Game Helpers ──────────────────────────────────────────────────────────────
import type { UserProfile, SaveState, Rarity, JobPath, Quest } from "./types";
import { VERSION } from "./constants";

// ── Scroll-in animation helper ─────────────────────────────────────────────
export function fadeUp(i = 0) {
  return {
    initial: { opacity: 0, y: 36 },
    whileInView: { opacity: 1, y: 0 } as const,
    viewport: { once: true, amount: 0.1 as const },
    transition: { duration: 0.45, delay: i * 0.07, ease: [0.25, 0.46, 0.45, 0.94] as const },
  };
}

export function ensureProfile(p?: UserProfile): UserProfile {
  return p ?? { accepted: true, avatarName: "", avatarSigil: "blade", age: "", occupation: "", focusAreas: [], category: "generic" };
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

export function dayKeyLocal(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function clamp(n: number, min: number, max: number) { return Math.max(min, Math.min(max, n)); }

export function calcLevelFromXp(xp: number) { return Math.floor(xp / 250) + 1; }

export function calcRank(level: number): "E" | "D" | "C" | "B" | "A" | "S" {
  if (level >= 25) return "S";
  if (level >= 20) return "A";
  if (level >= 15) return "B";
  if (level >= 10) return "C";
  if (level >= 5)  return "D";
  return "E";
}

export function categorizeOccupation(s: string): UserProfile["category"] {
  const l = s.toLowerCase();
  if (l.includes("interior") || l.includes("architect") || l.includes("design") || l.includes("autocad") || l.includes("draft")) return "interior_design";
  if (l.includes("software") || l.includes("developer") || l.includes("computer") || l.includes("cs") || l.includes("program")) return "developer";
  if (l.includes("student") || l.includes("major")) return "student";
  return "generic";
}

export function baseState(): SaveState {
  return {
    v: VERSION, createdAt: Date.now(),
    xp: 0, gold: 0, level: 1,
    lastDayKey: dayKeyLocal(),
    dailyQuests: [],
    penaltyActive: false, penaltyQuest: undefined,
    failureDays: 0, decayActive: false, rusted: false,
    pathUnlocked: false, selectedPath: undefined,
    inventory: { ownedIds: [], equipped: {} },
    greatQuest: undefined,
  };
}

export function rarityToGlowClass(r: Rarity) {
  return r === "Common" ? "glow-common" : r === "Rare" ? "glow-rare" : r === "Epic" ? "glow-epic" : "glow-legendary";
}

export function buildPathsFor(category: UserProfile["category"]): JobPath[] {
  if (category === "interior_design") return [
    { id: "grand_architect",  name: "Grand Architect",  vibe: "Technical focus — drafting mastery.",           multipliers: { drafting: 1.5, technical: 1.25 } },
    { id: "ethereal_stylist", name: "Ethereal Stylist",  vibe: "Creative focus — mood, palette, composition.", multipliers: { creative: 1.5, focus_1: 1.2, focus_2: 1.2, focus_3: 1.2 } },
    { id: "iron_visionary",   name: "Iron Visionary",   vibe: "Balance — body + work discipline.",             multipliers: { fitness: 1.5, deepwork: 1.25 } },
  ];
  if (category === "developer") return [
    { id: "systems_mage",   name: "Systems Mage",   vibe: "Architecture + deep work.",        multipliers: { deepwork: 1.5, technical: 1.25 } },
    { id: "debug_paladin",  name: "Debug Paladin",  vibe: "Relentless problem-solving.",       multipliers: { technical: 1.5, admin: 1.1 } },
    { id: "balance_ranger", name: "Balance Ranger", vibe: "Sustainability + fitness cadence.", multipliers: { fitness: 1.5, deepwork: 1.2 } },
  ];
  if (category === "student") return [
    { id: "scholar_savant",  name: "Scholar Savant",  vibe: "Study sessions become spells.",    multipliers: { deepwork: 1.5, technical: 1.2 } },
    { id: "steady_grinder",  name: "Steady Grinder",  vibe: "Consistency above all.",           multipliers: { admin: 1.25, deepwork: 1.2 } },
    { id: "life_alchemist",  name: "Life Alchemist",  vibe: "Balance habits for long streaks.", multipliers: { fitness: 1.5, creative: 1.2 } },
  ];
  return [
    { id: "steady_grinder", name: "Steady Grinder", vibe: "Consistency above all.",           multipliers: { deepwork: 1.3, admin: 1.2 } },
    { id: "life_alchemist",  name: "Life Alchemist",  vibe: "Balance habits for long streaks.", multipliers: { fitness: 1.4, creative: 1.2 } },
    { id: "systems_mage",   name: "Systems Mage",   vibe: "Structure your life like a system.",multipliers: { technical: 1.35, deepwork: 1.25 } },
  ];
}

export function generateDailyQuests(profile: UserProfile): Quest[] {
  const f1 = profile.focusAreas[0] ?? "Focus Area 1";
  const f2 = profile.focusAreas[1] ?? "Focus Area 2";
  const f3 = profile.focusAreas[2] ?? "Focus Area 3";

  const base: Array<Omit<Quest, "completed" | "id">> = [
    { title: `Deep Work: 25–50 minutes on ${f1}`, xp: 40, gold: 25, tag: "focus_1" },
    { title: `Skill Block: 30 minutes on ${f2}`,  xp: 35, gold: 22, tag: "focus_2" },
    { title: `Progress Step: 20 minutes on ${f3}`,xp: 30, gold: 20, tag: "focus_3" },
    { title: "Admin: clear 1 annoying task (email/form/booking)",         xp: 20, gold: 14, tag: "admin" },
    { title: "Fitness: move for 20 minutes (walk/gym/mobility)",          xp: 30, gold: 18, tag: "fitness" },
    { title: "Deep Work: close 1 open loop (finish a small deliverable)", xp: 35, gold: 22, tag: "deepwork" },
  ];

  if (profile.category === "interior_design") {
    base.splice(1, 0,
      { title: "Draft: practice AutoCAD commands (15–20 min drill)",         xp: 35, gold: 24, tag: "drafting" },
      { title: "Design: review a color palette + annotate choices",           xp: 30, gold: 22, tag: "creative" },
      { title: "Technical: draft a simple 3D room blockout (20 min)",         xp: 45, gold: 28, tag: "technical" },
    );
  } else if (profile.category === "developer") {
    base.splice(1, 0,
      { title: "Technical: implement one small feature end-to-end", xp: 45, gold: 28, tag: "technical" },
      { title: "Deep Work: 30 minutes code review / refactor",       xp: 40, gold: 25, tag: "deepwork" },
    );
  } else if (profile.category === "student") {
    base.splice(1, 0,
      { title: "Study: 30 minutes active recall (questions, not reread)", xp: 40, gold: 24, tag: "technical" },
      { title: "Creative: summarize notes in 10 bullet points",           xp: 25, gold: 16, tag: "creative" },
    );
  }

  const withIds = base.slice(0, 7).map((q) => ({ ...q, id: uid("q"), completed: false }));
  const sorted = [...withIds].sort((a, b) => b.xp - a.xp);
  const bossId = sorted[0]?.id;
  const eliteId = sorted[1]?.id;
  return withIds.map((q) => ({
    ...q,
    tier: (q.id === bossId ? "boss" : q.id === eliteId ? "elite" : "common") as Quest["tier"],
  }));
}

export function makePenaltyQuest(failureDays: number): Quest {
  const tier = clamp(failureDays, 1, 5);
  const titles = [
    "Penalty Quest: 15 min cleanup (desk/files/inbox)",
    "Penalty Quest: 25 min focused catch-up (single task)",
    "Penalty Quest: 35 min cardio/walk (no phone)",
    "Penalty Quest: 45 min deep work (deliverable only)",
    "Penalty Quest: 60 min punishment run (finish something overdue)",
  ];
  return { id: uid("pen"), title: titles[tier - 1] ?? titles[0], xp: 20 * tier, gold: 10 * tier, completed: false, tag: "penalty" };
}

export function makeGreatQuest(): Quest {
  return { id: uid("great"), title: "GREAT QUEST: 90 min uninterrupted deep work + proof notes", xp: 220, gold: 140, completed: false, tag: "great" };
}

export function applyMultiplier(base: number, multiplier?: number) {
  return multiplier ? Math.round(base * multiplier) : base;
}
