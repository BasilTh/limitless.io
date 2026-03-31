"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import {
  Sword, Shield, Gem, Zap, Coins, Skull,
  LayoutDashboard, ShoppingBag, User, Terminal,
  Bell, Settings, Target, Star, Crown,
} from "lucide-react";

// ── Scroll-in animation helper ────────────────────────────────────────────────
function fadeUp(i = 0) {
  return {
    initial: { opacity: 0, y: 36 },
    whileInView: { opacity: 1, y: 0 } as const,
    viewport: { once: true, amount: 0.1 as const },
    transition: { duration: 0.45, delay: i * 0.07, ease: [0.25, 0.46, 0.45, 0.94] as const },
  };
}

// ── Types ─────────────────────────────────────────────────────────────────────
type FocusArea = string;
type AvatarSigil = "blade" | "wolf" | "crown";

type UserProfile = {
  accepted: boolean;
  avatarName: string;
  avatarSigil: AvatarSigil;
  age: string;
  occupation: string;
  focusAreas: FocusArea[];
  category: "interior_design" | "developer" | "student" | "generic";
};

type QuestTag =
  | "focus_1" | "focus_2" | "focus_3"
  | "drafting" | "creative" | "technical"
  | "fitness" | "admin" | "deepwork"
  | "penalty" | "great";

type Quest = {
  id: string;
  title: string;
  xp: number;
  gold: number;
  completed: boolean;
  tag: QuestTag;
  tier?: "common" | "elite" | "boss";
};

type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

type Item = {
  id: string;
  name: string;
  rarity: Rarity;
  cost: number;
  slot: "Weapon" | "Armor" | "Trinket";
  desc: string;
};

type PathId =
  | "grand_architect" | "ethereal_stylist" | "iron_visionary"
  | "systems_mage" | "debug_paladin" | "balance_ranger"
  | "scholar_savant" | "steady_grinder" | "life_alchemist";

type JobPath = {
  id: PathId;
  name: string;
  vibe: string;
  multipliers: Partial<Record<QuestTag, number>>;
};

type SaveState = {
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

// ── Constants ─────────────────────────────────────────────────────────────────
const STORAGE_KEY = "limitless.io.save.v1";
const INTRO_KEY = "limitless.io.intro.seen";
const VERSION = 1;

const ITEM_POOL: Item[] = [
  { id: "itm_001", name: "Glint Dagger",                rarity: "Common",    cost: 40,  slot: "Weapon",  desc: "Lightweight. Reliable. No excuses." },
  { id: "itm_002", name: "Rune Notebook",               rarity: "Common",    cost: 45,  slot: "Trinket", desc: "Improves memory through rituals (notes)." },
  { id: "itm_003", name: "Magenta Sigil",               rarity: "Rare",      cost: 120, slot: "Trinket", desc: "Rare focus amplifier. Shifts attention instantly." },
  { id: "itm_004", name: "Neon Bastion",                rarity: "Rare",      cost: 140, slot: "Armor",   desc: "Defensive routines. Blocks chaos." },
  { id: "itm_005", name: "Violet Crown",                rarity: "Epic",      cost: 260, slot: "Armor",   desc: "Epic discipline aura. Your posture changes." },
  { id: "itm_006", name: "Astral Draftblade",           rarity: "Epic",      cost: 280, slot: "Weapon",  desc: "Precision work. Clean lines. No jitter." },
  { id: "itm_007", name: "Legend Relic: Limitless Core",rarity: "Legendary", cost: 520, slot: "Trinket", desc: "A system within the System. Restores resolve." },
  { id: "itm_008", name: "Legend Weapon: Night Prism",  rarity: "Legendary", cost: 560, slot: "Weapon",  desc: "Turns time into progress. Unforgiving." },
];

const SLOT_TYPES = ["Weapon", "Armor", "Trinket"] as const;
const SIGIL_TYPES = ["blade", "wolf", "crown"] as const;

const ARCHETYPES = [
  { id: "power"     as const, Icon: Target, label: "POWER",     sub: "Forge your strength through relentless discipline." },
  { id: "wealth"    as const, Icon: Coins,  label: "WEALTH",    sub: "Convert daily effort into compounding resources." },
  { id: "ascension" as const, Icon: Star,   label: "ASCENSION", sub: "Transcend limits. Become something greater." },
];

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${4 + i * 7}%`,
  delay: `${i * 0.55}s`,
  duration: `${6 + (i % 4)}s`,
}));

const NAV_ITEMS = [
  { id: "quests",    Icon: LayoutDashboard, label: "Dashboard" },
  { id: "shop",      Icon: ShoppingBag,     label: "Armory" },
  { id: "character", Icon: User,            label: "Character" },
  { id: "system",    Icon: Terminal,        label: "System" },
] as const;

type SectionId = typeof NAV_ITEMS[number]["id"];

// ── Helpers ───────────────────────────────────────────────────────────────────
function ensureProfile(p?: UserProfile): UserProfile {
  return p ?? { accepted: true, avatarName: "", avatarSigil: "blade", age: "", occupation: "", focusAreas: [], category: "generic" };
}

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function dayKeyLocal(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function clamp(n: number, min: number, max: number) { return Math.max(min, Math.min(max, n)); }

function calcLevelFromXp(xp: number) { return Math.floor(xp / 250) + 1; }

function calcRank(level: number): "E" | "D" | "C" | "B" | "A" | "S" {
  if (level >= 25) return "S";
  if (level >= 20) return "A";
  if (level >= 15) return "B";
  if (level >= 10) return "C";
  if (level >= 5)  return "D";
  return "E";
}

function categorizeOccupation(s: string): UserProfile["category"] {
  const l = s.toLowerCase();
  if (l.includes("interior") || l.includes("architect") || l.includes("design") || l.includes("autocad") || l.includes("draft")) return "interior_design";
  if (l.includes("software") || l.includes("developer") || l.includes("computer") || l.includes("cs") || l.includes("program")) return "developer";
  if (l.includes("student") || l.includes("major")) return "student";
  return "generic";
}

function baseState(): SaveState {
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

function rarityToGlowClass(r: Rarity) {
  return r === "Common" ? "glow-common" : r === "Rare" ? "glow-rare" : r === "Epic" ? "glow-epic" : "glow-legendary";
}

function buildPathsFor(category: UserProfile["category"]): JobPath[] {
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

function generateDailyQuests(profile: UserProfile): Quest[] {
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

function makePenaltyQuest(failureDays: number): Quest {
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

function makeGreatQuest(): Quest {
  return { id: uid("great"), title: "GREAT QUEST: 90 min uninterrupted deep work + proof notes", xp: 220, gold: 140, completed: false, tag: "great" };
}

function applyMultiplier(base: number, multiplier?: number) {
  return multiplier ? Math.round(base * multiplier) : base;
}

// ── Supabase persistence helpers ─────────────────────────────────────────────

async function dbLoad(): Promise<SaveState | null> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("game_state")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error || !data) return null;

  // Map DB columns back to SaveState shape
  return {
    v: VERSION,
    createdAt: new Date(data.created_at).getTime(),
    xp: data.xp,
    gold: data.gold,
    level: data.level,
    lastDayKey: data.last_day_key,
    dailyQuests: (data.daily_quests as Quest[]) ?? [],
    penaltyActive: data.penalty_active,
    penaltyQuest: data.penalty_quest as Quest | undefined,
    failureDays: data.failure_days,
    decayActive: data.decay_active,
    rusted: data.rusted,
    greatQuest: data.great_quest as Quest | undefined,
    profile: data.profile as UserProfile | undefined,
    pathUnlocked: data.path_unlocked,
    selectedPath: data.selected_path as JobPath | undefined,
    inventory: (data.inventory as SaveState["inventory"]) ?? { ownedIds: [], equipped: {} },
  };
}

async function dbSave(state: SaveState): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("game_state").upsert({
    user_id: user.id,
    xp: state.xp,
    gold: state.gold,
    level: state.level,
    last_day_key: state.lastDayKey,
    daily_quests: state.dailyQuests,
    penalty_active: state.penaltyActive,
    penalty_quest: state.penaltyQuest ?? null,
    failure_days: state.failureDays,
    decay_active: state.decayActive,
    rusted: state.rusted,
    great_quest: state.greatQuest ?? null,
    profile: state.profile ?? null,
    path_unlocked: state.pathUnlocked,
    selected_path: state.selectedPath ?? null,
    inventory: state.inventory,
  }, { onConflict: "user_id" });
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function Page() {
  const [mounted, setMounted] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("system");
  const [save, setSave] = useState<SaveState>(() => baseState());

  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<Array<{ id: string; from: "system" | "user"; text: string }>>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const [avatarInput, setAvatarInput] = useState("");
  const [sigilChoice, setSigilChoice] = useState<AvatarSigil>("blade");
  const [lastCompletedId, setLastCompletedId] = useState<string | null>(null);
  const [rankNotice, setRankNotice] = useState<string | null>(null);
  const [showInitScreen, setShowInitScreen] = useState(false);
  const [selectedArchetype, setSelectedArchetype] = useState<"power" | "wealth" | "ascension" | null>(null);

  // ── AI Brain state ────────────────────────────────────────────────────────
  const [aiThinking, setAiThinking] = useState(0);
  const startThinking = () => setAiThinking((n) => n + 1);
  const stopThinking = () => setAiThinking((n) => Math.max(0, n - 1));
  const [questFlavors, setQuestFlavors] = useState<Record<string, string>>({});
  const [wardenMsg, setWardenMsg] = useState("");
  const [catalystIntro, setCatalystIntro] = useState("");

  const prevRankRef = useRef<string | null>(null);
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const questFlavorKeyRef = useRef("");
  const prevPenaltyRef = useRef(false);
  const catalystCalledRef = useRef(false);

  const todayKey = useMemo(() => dayKeyLocal(), []);
  const paths = useMemo(() => (save.profile ? buildPathsFor(save.profile.category) : []), [save.profile]);
  const level = save.level;

  // ── Mount / load save ──────────────────────────────────────────────────────
  useEffect(() => {
    setMounted(true);

    async function loadState() {
      // Try Supabase first
      let initial: Partial<SaveState> | null = null;
      try {
        initial = await dbLoad();
      } catch { /* ignore — fall through to localStorage */ }

      // Fall back to localStorage if no Supabase data (first-time user or not logged in)
      if (!initial) {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) initial = JSON.parse(raw) as Partial<SaveState>;
        } catch { /* ignore */ }
      }

      if (!initial) {
        const s = baseState();
        setSave(s);
        seedInitChat(s);
        if (!localStorage.getItem(INTRO_KEY)) setShowInitScreen(true);
        return;
      }

      const merged: SaveState = { ...baseState(), ...initial, v: VERSION };

      if (merged.lastDayKey !== todayKey) {
        const missed = (merged.dailyQuests ?? []).some((q) => !q.completed);
        const nextFailureDays = missed ? (merged.failureDays ?? 0) + 1 : (merged.failureDays ?? 0);
        if (merged.profile) merged.dailyQuests = generateDailyQuests(merged.profile);
        merged.lastDayKey = todayKey;
        if (missed) {
          merged.penaltyActive = true;
          merged.failureDays = nextFailureDays;
          merged.penaltyQuest = makePenaltyQuest(nextFailureDays);
        } else {
          merged.penaltyActive = false;
          merged.penaltyQuest = undefined;
          merged.failureDays = nextFailureDays;
        }
        if (merged.failureDays >= 5) {
          if (!merged.decayActive) merged.gold = Math.floor(merged.gold * 0.8);
          merged.decayActive = true;
          merged.rusted = true;
          merged.greatQuest = merged.greatQuest ?? makeGreatQuest();
        }
      }

      merged.level = calcLevelFromXp(merged.xp);
      if (merged.level >= 10) merged.pathUnlocked = true;

      setSave(merged);
      setActiveSection(merged.profile ? "quests" : "system");
      seedInitChat(merged);
      if (!merged.profile && !localStorage.getItem(INTRO_KEY)) setShowInitScreen(true);
    }

    loadState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayKey]);

  // ── Persist save ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mounted) return;
    // Write to Supabase (primary) and localStorage (offline backup)
    dbSave(save).catch(() => {/* silent — localStorage backup below */});
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch {}
  }, [save, mounted]);

  // ── Chat auto-scroll ──────────────────────────────────────────────────────
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog]);

  // ── Completion timer cleanup ──────────────────────────────────────────────
  useEffect(() => {
    return () => { if (completionTimerRef.current) clearTimeout(completionTimerRef.current); };
  }, []);

  // ── Rank-up notification ──────────────────────────────────────────────────
  useEffect(() => {
    if (!mounted) return;
    const newRank = calcRank(save.level);
    if (prevRankRef.current !== null && prevRankRef.current !== newRank) {
      setRankNotice(newRank);
      const t = setTimeout(() => setRankNotice(null), 2500);
      prevRankRef.current = newRank;
      return () => clearTimeout(t);
    }
    prevRankRef.current = newRank;
  }, [save.level, mounted]);

  // ── Scroll spy ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mounted) return;

    const handleScroll = () => {
      const scrollY = window.scrollY + 90;
      let active: SectionId = "quests";
      for (const { id } of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= scrollY) active = id;
      }
      setActiveSection(active);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mounted]);

  // ── Escape key dismissal for contract modal ───────────────────────────────
  useEffect(() => {
    const contractVisible = !showInitScreen && (!save.profile || save.profile.accepted !== true);
    if (!contractVisible) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSave((s) => ({
          ...s,
          profile: {
            accepted: false,
            avatarName: "",
            avatarSigil: "blade",
            age: "",
            occupation: "",
            focusAreas: [],
            category: "generic",
          },
        }));
        systemSay("SYSTEM: CONTRACT DECLINED.");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showInitScreen, save.profile]);

  // ── Helpers ───────────────────────────────────────────────────────────────
  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top, behavior: "smooth" });
  }

  function seedInitChat(state: SaveState) {
    if (state.profile?.accepted && state.profile.avatarName) {
      setChatLog([
        { id: uid("sys"), from: "system", text: `SYSTEM ONLINE. Welcome back, ${state.profile.avatarName}.` },
        { id: uid("sys"), from: "system", text: "Daily Quests synchronized." },
      ]);
      return;
    }
    setChatLog([{ id: uid("sys"), from: "system", text: "SYSTEM: Awaiting contract acceptance…" }]);
  }

  function systemSay(text: string) {
    setChatLog((p) => [...p, { id: uid("sys"), from: "system", text }]);
  }

  function userSay(text: string) {
    setChatLog((p) => [...p, { id: uid("usr"), from: "user", text }]);
  }

  const profileReady =
    !!save.profile && !!save.profile.age && !!save.profile.occupation && save.profile.focusAreas.length === 3;

  const introStage =
    !save.profile ? "challenge"
    : save.profile.accepted !== true ? "declined"
    : !save.profile.avatarName ? "avatar"
    : !profileReady ? "interview"
    : "done";

  const lastSystemMsgId = useMemo(() => {
    for (let i = chatLog.length - 1; i >= 0; i--) {
      if (chatLog[i].from === "system") return chatLog[i].id;
    }
    return null;
  }, [chatLog]);

  function ingestInitAnswer(msg: string) {
    setSave((s: SaveState) => {
      const current = ensureProfile(s.profile);
      if (!current.avatarName) return s;
      if (!current.age) return { ...s, profile: { ...current, age: msg.trim() } };
      if (!current.occupation) {
        const occupation = msg.trim();
        return { ...s, profile: { ...current, occupation, category: categorizeOccupation(occupation) } };
      }
      if (current.focusAreas.length < 3) {
        const focusAreas = [...current.focusAreas, msg.trim()].slice(0, 3);
        const nextProfile = { ...current, focusAreas };
        if (focusAreas.length === 3) {
          return { ...s, profile: nextProfile, dailyQuests: generateDailyQuests(nextProfile), lastDayKey: dayKeyLocal() };
        }
        return { ...s, profile: nextProfile };
      }
      return s;
    });
  }

  function submitChat(e: React.FormEvent) {
    e.preventDefault();
    const msg = chatInput.trim();
    if (!msg) return;
    userSay(msg);
    setChatInput("");

    if (!profileReady) {
      ingestInitAnswer(msg);
      callAgent(msg);
      return;
    }

    const m = msg.toLowerCase();
    if      (m === "quests")    scrollToSection("quests");
    else if (m === "shop")      scrollToSection("shop");
    else if (m === "character") scrollToSection("character");
    else if (m === "system")    scrollToSection("system");
    else                        void callAgent(msg, "system");
  }

  function rewardForQuest(q: Quest) {
    const mult = save.selectedPath?.multipliers?.[q.tag];
    return { xp: applyMultiplier(q.xp, mult), gold: applyMultiplier(q.gold, mult), mult };
  }

  function toggleQuest(id: string) {
    if (save.penaltyActive) return;
    const quest = save.dailyQuests.find((q) => q.id === id);
    if (quest && !quest.completed) {
      if (completionTimerRef.current) clearTimeout(completionTimerRef.current);
      setLastCompletedId(id);
      completionTimerRef.current = setTimeout(() => setLastCompletedId(null), 700);
    }

    setSave((s) => {
      const idx = s.dailyQuests.findIndex((q) => q.id === id);
      if (idx < 0) return s;
      const before = s.dailyQuests[idx];
      const afterCompleted = !before.completed;
      const dailyQuests = s.dailyQuests.map((q) => q.id === id ? { ...q, completed: afterCompleted } : q);
      let xp = s.xp;
      let gold = s.gold;
      const { xp: rxp, gold: rgold } = rewardForQuest(before);
      if (!before.completed && afterCompleted)       { xp += rxp;                  gold += rgold; }
      else if (before.completed && !afterCompleted)  { xp = Math.max(0, xp - rxp); gold = Math.max(0, gold - rgold); }
      const newLevel = calcLevelFromXp(xp);
      return { ...s, dailyQuests, xp, gold, level: newLevel, pathUnlocked: s.pathUnlocked || newLevel >= 10 };
    });
  }

  function completePenaltyQuest() {
    setSave((s) => {
      const pq = s.penaltyQuest;
      if (!pq) return { ...s, penaltyActive: false };
      const xp = s.xp + pq.xp;
      const gold = s.gold + pq.gold;
      const newLevel = calcLevelFromXp(xp);
      return { ...s, xp, gold, level: newLevel, pathUnlocked: s.pathUnlocked || newLevel >= 10, penaltyActive: false, penaltyQuest: undefined };
    });
    systemSay("PENALTY RESOLVED. ACCESS RESTORED.");
  }

  async function callAgent(userText: string, mode = introStage === "done" ? "system" : "architect") {
    startThinking();
    try {
      const messages = chatLog.map((m) => ({
        role: m.from === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      }));
      messages.push({ role: "user" as const, content: userText });

      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, mode, context: { stage: introStage, profile: save.profile ?? null, level: save.level } }),
      });

      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) { systemSay(String((await res.json()).text)); return; }
      const text = await res.text();
      if (text.trim()) systemSay(text.trim());
    } catch {
      systemSay("SYSTEM ERROR: Connection failed. Try again.");
    } finally {
      stopThinking();
    }
  }

  async function callQuestmaster(quests: Quest[]) {
    if (!quests.length) return;
    startThinking();
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "questmaster",
          quests: quests.map((q) => ({ title: q.title, xp: q.xp, gold: q.gold, tag: q.tag, tier: q.tier })),
          context: { profile: save.profile, streak: { failureDays: save.failureDays } },
        }),
      });
      if (!res.ok) return;
      const { flavored } = (await res.json()) as { flavored?: string[] };
      if (!Array.isArray(flavored)) return;
      const map: Record<string, string> = {};
      quests.forEach((q, i) => { if (flavored[i]) map[q.id] = flavored[i]; });
      setQuestFlavors(map);
    } catch { /* offline — keep static titles */ }
    finally { stopThinking(); }
  }

  async function callWarden() {
    startThinking();
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "warden",
          messages: [{ role: "user", content: "Issue the penalty notice to the Player who failed their daily quests." }],
          context: { failureDays: save.failureDays, penaltyActive: true, profile: save.profile },
        }),
      });
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) { const d = await res.json() as { text?: string }; setWardenMsg(d.text ?? ""); return; }
      const text = await res.text();
      if (text.trim()) setWardenMsg(text.trim());
    } catch { /* offline */ }
    finally { stopThinking(); }
  }

  async function callCatalyst(currentPaths: typeof paths) {
    if (catalystCalledRef.current) return;
    catalystCalledRef.current = true;
    startThinking();
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "catalyst",
          messages: [{ role: "user", content: "Reveal the three destiny paths." }],
          context: {
            profile: save.profile,
            level: save.level,
            paths: currentPaths.map((p) => ({ name: p.name, vibe: p.vibe })),
            behaviorData: { failureDays: save.failureDays },
          },
        }),
      });
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) { const d = await res.json() as { text?: string }; setCatalystIntro(d.text ?? ""); return; }
      const text = await res.text();
      if (text.trim()) setCatalystIntro(text.trim());
    } catch { /* offline */ }
    finally { stopThinking(); }
  }

  // ── AI Brain triggers ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!mounted || !save.profile || !save.dailyQuests.length) return;
    const key = save.dailyQuests.map((q) => q.id).join(",");
    if (key === questFlavorKeyRef.current) return;
    questFlavorKeyRef.current = key;
    setQuestFlavors({});
    void callQuestmaster(save.dailyQuests);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save.dailyQuests, mounted]);

  useEffect(() => {
    if (!mounted) return;
    if (save.penaltyActive && !prevPenaltyRef.current) void callWarden();
    prevPenaltyRef.current = save.penaltyActive;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save.penaltyActive, mounted]);


  const showAvatar = !!save.profile && save.profile.accepted === true && !save.profile.avatarName;

  function completeGreatQuest() {
    setSave((s) => {
      const gq = s.greatQuest;
      if (!gq) return s;
      const xp = s.xp + gq.xp;
      const gold = s.gold + gq.gold;
      const newLevel = calcLevelFromXp(xp);
      return { ...s, xp, gold, level: newLevel, pathUnlocked: s.pathUnlocked || newLevel >= 10, decayActive: false, rusted: false, failureDays: 0, greatQuest: undefined };
    });
    systemSay("SYSTEM LIGHT RESTORED. NEON EFFECTS REACTIVATED.");
  }

  function selectPath(p: JobPath) {
    setSave((s) => ({ ...s, selectedPath: p }));
    systemSay(`JOB CHANGE CONFIRMED: ${p.name}`);
    systemSay("REWARD MULTIPLIERS APPLIED.");
  }

  function buyItem(itemId: string) {
    if (save.penaltyActive) return;
    const item = ITEM_POOL.find((i) => i.id === itemId);
    if (!item) return;
    setSave((s) => {
      if (s.inventory.ownedIds.includes(itemId) || s.gold < item.cost) return s;
      return { ...s, gold: s.gold - item.cost, inventory: { ...s.inventory, ownedIds: [...s.inventory.ownedIds, itemId] } };
    });
  }

  function equipItem(itemId: string) {
    if (save.penaltyActive) return;
    const item = ITEM_POOL.find((i) => i.id === itemId);
    if (!item) return;
    setSave((s) => {
      if (!s.inventory.ownedIds.includes(itemId)) return s;
      return { ...s, inventory: { ...s.inventory, equipped: { ...s.inventory.equipped, [item.slot]: itemId } } };
    });
  }

  function dismissInitScreen() {
    setShowInitScreen(false);
    try { localStorage.setItem(INTRO_KEY, "1"); } catch {}
  }

  // ── Derived ───────────────────────────────────────────────────────────────
  const completedCount = save.dailyQuests.filter((q) => q.completed).length;
  const totalCount = save.dailyQuests.length;
  const locked = save.penaltyActive;
  const bossQuests  = save.dailyQuests.filter((q) => q.tier === "boss");
  const eliteQuests = save.dailyQuests.filter((q) => q.tier === "elite");
  const commonQuests = save.dailyQuests.filter((q) => q.tier === "common");
  const ownedItems = useMemo(() => ITEM_POOL.filter((i) => save.inventory.ownedIds.includes(i.id)), [save.inventory.ownedIds]);
  const shouldShowJobSelection = profileReady && save.pathUnlocked && !save.selectedPath;

  // Catalyst trigger — placed here because shouldShowJobSelection must be declared first
  useEffect(() => {
    if (!mounted || !shouldShowJobSelection || paths.length === 0) return;
    void callCatalyst(paths);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldShowJobSelection, mounted]);

  const PURPLE = "#a855f7";
  const MAGENTA = "#d946ef";
  const RED = "#ef4444";
  const HUD_GLOW = "shadow-[0_0_20px_rgba(168,85,247,0.55)]";
  const HUD_GLOW_SOFT = "shadow-[0_0_16px_rgba(168,85,247,0.35)]";

  if (!mounted) return <div className="min-h-dvh bg-black" />;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className={`bg-black text-zinc-100 ${save.rusted ? "system-rusted" : ""}`}>

      {/* ═══ MODALS ═══════════════════════════════════════════════════════════ */}

      {/* Contract */}
      <AnimatePresence>
        {!showInitScreen && (!save.profile || save.profile.accepted !== true) && (
          <motion.div className="sl-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="sl-panel"
              initial={{ y: 16, scale: 0.98, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 10, scale: 0.98, opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 22 }}
            >
              <div className="sl-frame" />
              <div className="sl-header">
                <div className="sl-badge"><span className="text-white/80">!</span></div>
                <div className="sl-title">NOTIFICATION</div>
              </div>
              <div className="sl-body">
                You have acquired the qualifications to become a <em>Player</em>.
                <br />This system is unforgiving. You will level yourself daily.
                <br />Will you accept?
              </div>
              <div className="sl-actions">
                <button className="sl-btn primary" onClick={() => {
                  setSave((s) => ({ ...s, profile: { accepted: true, avatarName: "", avatarSigil: "blade", age: "", occupation: "", focusAreas: [], category: "generic" } }));
                  systemSay("SYSTEM: CONTRACT ACCEPTED.");
                }}>YES</button>
                <button className="sl-btn" onClick={() => {
                  setSave((s) => ({ ...s, profile: { accepted: false, avatarName: "", avatarSigil: "blade", age: "", occupation: "", focusAreas: [], category: "generic" } }));
                  systemSay("SYSTEM: CONTRACT DECLINED.");
                }}>NO</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Avatar */}
      <AnimatePresence>
        {showAvatar && (
          <motion.div className="sl-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="sl-panel"
              initial={{ y: 16, scale: 0.98, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 10, scale: 0.98, opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 22 }}
            >
              <div className="sl-frame" />
              <div className="sl-header">
                <div className="sl-badge"><span className="text-white/80">★</span></div>
                <div className="sl-title">CHOOSE YOUR IDENTITY</div>
              </div>
              <div className="sl-body">Enter your <em>Hunter name</em> and choose a sigil.</div>
              <div className="px-[18px] pb-4">
                <input
                  value={avatarInput} onChange={(e) => setAvatarInput(e.target.value)}
                  placeholder="Hunter name…" autoFocus
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-3 text-sm text-white placeholder:text-white/30 focus-visible:ring-1 focus-visible:ring-purple-500/60 focus:border-white/20"
                />
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {SIGIL_TYPES.map((s) => (
                    <button key={s} onClick={() => setSigilChoice(s)} className={["sl-btn text-center", sigilChoice === s ? "primary" : ""].join(" ")}>
                      <div className="flex justify-center mb-1">
                        {s === "blade"
                          ? <Sword size={20} color={sigilChoice === s ? "rgba(168,85,247,0.9)" : "rgba(255,255,255,0.45)"} />
                          : s === "wolf"
                          ? <Zap size={20} color={sigilChoice === s ? "rgba(68,94,242,0.9)" : "rgba(255,255,255,0.45)"} />
                          : <Crown size={20} color={sigilChoice === s ? "rgba(217,70,239,0.9)" : "rgba(255,255,255,0.45)"} />}
                      </div>
                      <div className="text-xs capitalize text-white/70">{s}</div>
                    </button>
                  ))}
                </div>
                <button
                  disabled={!avatarInput.trim()}
                  onClick={() => {
                    const name = avatarInput.trim();
                    if (!name) return;
                    setSave((s) => ({ ...s, profile: { ...ensureProfile(s.profile), avatarName: name, avatarSigil: sigilChoice } }));
                    setAvatarInput("");
                    systemSay(`SYSTEM: Identity confirmed. Welcome, ${name}.`);
                    void callAgent(`My hunter name is ${name} and my sigil is ${sigilChoice}.`);
                  }}
                  className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-40 neon-button"
                  style={{ color: PURPLE }}
                >Confirm Identity</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Job selection */}
      <AnimatePresence>
        {shouldShowJobSelection && !locked && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70" />
            <motion.div
              className={`relative w-full max-w-2xl rounded-3xl border border-white/10 bg-black/60 p-6 backdrop-blur-xl ${HUD_GLOW}`}
              initial={{ y: 18, scale: 0.98, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 12, scale: 0.98, opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 22 }}
            >
              <div className="text-xs text-white/60">JOB CHANGE EVENT</div>
              <div className="mt-1 text-xl font-semibold" style={{ color: PURPLE }}>LEVEL 10 REACHED</div>
              <div className="mt-2 text-sm text-white/70">
                The System analyzed your occupation: <span className="text-white">{save.profile?.occupation}</span>
              </div>
              {catalystIntro && (
                <div className="mt-3 rounded-xl border border-white/8 bg-white/4 px-4 py-3 text-xs leading-relaxed text-white/60 whitespace-pre-line">
                  {catalystIntro}
                </div>
              )}
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {paths.slice(0, 3).map((p) => (
                  <button key={p.id} onClick={() => selectPath(p)}
                    className={["rounded-2xl border border-white/10 bg-white/5 p-4 text-left hover:bg-white/10 neon-button", HUD_GLOW_SOFT].join(" ")}
                  >
                    <div className="text-sm font-semibold" style={{ color: MAGENTA }}>{p.name}</div>
                    <div className="mt-2 text-xs text-white/60">{p.vibe}</div>
                    <div className="mt-3 text-[11px] text-white/50">
                      Boosts: <span className="text-white/70">{Object.entries(p.multipliers).slice(0, 3).map(([k, v]) => `${k} x${v}`).join(" · ")}</span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-4 text-xs text-white/40">Multipliers apply immediately to matching quest tags.</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Corruption lockdown */}
      <AnimatePresence>
        {save.penaltyActive && (
          <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 corruption-bg" />
            <div className="absolute inset-0 bg-black/55" />
            <motion.div
              className="relative mx-auto flex min-h-dvh max-w-2xl items-center justify-center px-4"
              initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
            >
              <div className="w-full rounded-3xl border border-white/10 bg-black/60 p-6 backdrop-blur-xl shadow-[0_0_22px_rgba(239,68,68,0.45)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold" style={{ color: RED }}>CORRUPTION STATE</div>
                    <div className="mt-1 text-2xl font-semibold text-white">UI LOCKED</div>
                    <div className="mt-2 text-sm text-white/70">
                      {wardenMsg || "You failed to complete tasks before 00:00. The System is no longer helpful."}
                    </div>
                  </div>
                  <div className="text-right text-xs text-white/50">
                    Failures: <span style={{ color: RED }}>{save.failureDays}</span>
                    {save.decayActive && <div className="mt-1 text-white/60">Decay: ACTIVE</div>}
                  </div>
                </div>
                <div className="mt-5 rounded-2xl border border-white/10 bg-black/60 p-4">
                  <div className="text-sm font-semibold text-white">Penalty Quest</div>
                  <div className="mt-2 text-sm text-white/80">{save.penaltyQuest?.title ?? "—"}</div>
                  <div className="mt-2 text-xs text-white/60">Rewards: +{save.penaltyQuest?.xp ?? 0} XP · +{save.penaltyQuest?.gold ?? 0} Gold</div>
                  <button onClick={completePenaltyQuest} className="mt-4 w-full rounded-2xl border border-white/10 bg-red-500/15 px-4 py-3 text-sm font-semibold text-white hover:bg-red-500/20">
                    Penalty Quest Complete
                  </button>
                  {save.decayActive && save.greatQuest && (
                    <div className="mt-3 text-xs text-white/50">Decay persists until Great Quest is completed below.</div>
                  )}
                </div>
                <div className="mt-4 text-xs text-white/40">Lockdown disables every control except this button.</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rank-up toast */}
      <AnimatePresence>
        {rankNotice && (
          <motion.div
            className="fixed bottom-8 left-1/2 z-[70] -translate-x-1/2 rounded-2xl border bg-black/90 px-8 py-5 backdrop-blur-xl overflow-hidden"
            initial={{ y: 24, opacity: 0, scale: 0.95 }}
            animate={{ y: 0,  opacity: 1, scale: 1.00 }}
            exit={{ y: -12, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            style={{
              borderColor: "rgba(168,85,247,0.40)",
              boxShadow: "0 0 40px rgba(168,85,247,0.55), 0 0 80px rgba(68,94,242,0.20), inset 0 0 0 1px rgba(168,85,247,0.18)",
            }}
          >
            {/* Top shimmer */}
            <div className="absolute top-0 left-0 right-0 h-px"
              style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.80), transparent)" }} />
            <div className="text-[10px] font-bold tracking-[0.28em] text-white/50">— RANK ADVANCEMENT —</div>
            <div className="mt-1.5 text-2xl font-black tracking-tight" style={{ color: PURPLE, textShadow: "0 0 20px rgba(168,85,247,0.70)" }}>
              {rankNotice}-RANK UNLOCKED
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ INIT CINEMATIC ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showInitScreen && (
          <motion.div className="init-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {PARTICLES.map((p, i) => (
              <div key={i} className="init-particle" style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }} />
            ))}
            <div className="relative z-10 flex w-full max-w-3xl flex-col items-center px-6 text-center">
              <div className="mb-6 flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-[10px] tracking-[0.3em] text-white/40">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                SYSTEM TRANSMISSION
              </div>
              <div className="text-4xl font-black tracking-tight text-white md:text-5xl">THE SYSTEM HAS</div>
              <div className="text-4xl font-black tracking-tight md:text-5xl" style={{ color: PURPLE }}>SELECTED A CANDIDATE</div>
              <div className="mt-4 mb-8 max-w-sm text-sm text-white/45">
                Your potential has been detected. Choose your archetype to begin the awakening protocol.
              </div>
              <div className="mb-8 grid w-full grid-cols-3 gap-4">
                {ARCHETYPES.map(({ id, Icon, label, sub }) => (
                  <div key={id} onClick={() => setSelectedArchetype(id)} className={["init-path-card", selectedArchetype === id ? "selected" : ""].join(" ")}>
                    <Icon size={24} color={selectedArchetype === id ? PURPLE : "rgba(255,255,255,0.35)"} style={{ margin: "0 auto 10px" }} />
                    <div className="mb-1.5 text-xs font-bold tracking-widest" style={{ color: selectedArchetype === id ? PURPLE : "rgba(255,255,255,0.65)" }}>{label}</div>
                    <div className="text-[11px] leading-relaxed text-white/35">{sub}</div>
                  </div>
                ))}
              </div>
              <button className="init-cta" onClick={dismissInitScreen}>INITIALIZE AWAKENING →</button>
              <div className="mt-8 text-[10px] tracking-widest text-white/18">LIMITLESS.IO v{VERSION}.0 // {save.lastDayKey}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ MAIN APP LAYOUT ══════════════════════════════════════════════════ */}
      {!showInitScreen && (
        <>
          {/* ── Navbar ─────────────────────────────────────────────────────── */}
          <nav className="hud-navbar">
            <div className="flex items-center gap-1.5 mr-auto">
              <span className="text-sm font-black tracking-widest" style={{ color: PURPLE }}>LIMITLESS</span>
              <span className="hidden text-[10px] text-white/25 tracking-widest sm:block">.IO</span>
            </div>
            <div className="hidden items-center gap-2 md:flex mr-3">
              <Zap size={11} color={PURPLE} />
              <div className="h-1 w-28 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${PURPLE}, ${MAGENTA})`, boxShadow: "0 0 6px rgba(168,85,247,0.7)" }}
                  animate={{ width: `${((save.xp % 250) / 250) * 100}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
              <span className="text-xs text-white/50">{save.xp} XP</span>
            </div>
            <div className="hidden items-center gap-3 text-xs md:flex mr-3">
              <span className="rounded-md border px-2 py-0.5 font-bold" style={{ color: PURPLE, borderColor: "rgba(168,85,247,0.4)", background: "rgba(168,85,247,0.1)" }}>
                {calcRank(level)}-RANK
              </span>
              <span className="text-white/55">LVL <span className="font-semibold text-white">{level}</span></span>
              <span className="flex items-center gap-1 text-white/55">
                <Coins size={10} color="#f59e0b" />
                <span className="font-semibold text-white">{save.gold}</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button aria-label="Notifications" className="grid h-8 w-8 place-items-center rounded-lg border border-white/8 transition-colors hover:bg-white/5 hover:border-white/14">
                <Bell size={14} color="rgba(255,255,255,0.4)" />
              </button>
              <button aria-label="Settings" className="grid h-8 w-8 place-items-center rounded-lg border border-white/8 transition-colors hover:bg-white/5 hover:border-white/14">
                <Settings size={14} color="rgba(255,255,255,0.4)" />
              </button>
              {save.profile?.avatarName && (
                <div className="grid h-8 w-8 place-items-center rounded-lg border text-xs font-bold"
                  style={{ borderColor: "rgba(168,85,247,0.3)", background: "rgba(168,85,247,0.12)", color: PURPLE }}>
                  {save.profile.avatarName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </nav>

          {/* ── Sidebar ────────────────────────────────────────────────────── */}
          <aside className="hud-sidebar">
            {NAV_ITEMS.map(({ id, Icon, label }) => {
              const isDisabled = id !== "system" && (!profileReady || locked);
              return (
                <button
                  key={id}
                  onClick={() => !isDisabled && scrollToSection(id)}
                  title={label}
                  aria-label={label}
                  disabled={isDisabled}
                  className={["hud-sidebar-btn", activeSection === id ? "active" : "", isDisabled ? "opacity-35" : ""].join(" ")}
                >
                  <Icon size={18} color={activeSection === id ? PURPLE : "rgba(255,255,255,0.4)"} />
                </button>
              );
            })}
          </aside>

          {/* ── Right Chat Panel ────────────────────────────────────────────── */}
          <aside className="hud-right">
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid rgba(242,242,242,0.08)" }}>
              <Terminal size={13} color={PURPLE} />
              <span className="text-[11px] font-bold tracking-[0.2em]" style={{ color: PURPLE }}>THE SYSTEM</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <div className="flex flex-col gap-2">
                {chatLog.map((m) => (
                  <div key={m.id}
                    className={["max-w-[94%] rounded-xl border px-3 py-2 text-xs leading-relaxed",
                      m.from === "system" ? "self-start border-white/10 bg-white/5" : "self-end border-white/10 bg-black/60",
                    ].join(" ")}
                  >
                    <span className={m.from === "system" ? "text-white/55" : "text-white/40"}>
                      {m.from === "system" ? "SYS" : "YOU"}:
                    </span>{" "}
                    <span className={m.from === "system" && m.id === lastSystemMsgId ? "system-typed" : ""}>{m.text}</span>
                  </div>
                ))}
                {aiThinking > 0 && (
                  <div className="max-w-[94%] self-start rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs leading-relaxed">
                    <span className="text-white/55">SYS:</span>{" "}
                    <span className="system-typed">SYSTEM PROCESSING...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>
            <div style={{ borderTop: "1px solid rgba(242,242,242,0.08)" }} className="p-3">
              <form onSubmit={submitChat} className="flex gap-2">
                <input
                  value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                  disabled={locked}
                  placeholder={profileReady ? "quests / shop / character…" : "Reply…"}
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white placeholder:text-white/30 focus-visible:ring-1 focus-visible:ring-purple-500/60 focus:border-white/20"
                />
                <button type="submit" disabled={locked}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold hover:bg-white/10 disabled:opacity-40 neon-button"
                  style={{ color: PURPLE }}
                >→</button>
              </form>
            </div>
          </aside>

          {/* ── Scrollable Main Content ─────────────────────────────────────── */}
          <main className="hud-main">
            {profileReady ? (
              <>
                {/* ── QUESTS ─────────────────────────────────────────────── */}
                <section id="quests" className="mb-24">
                  <motion.div {...fadeUp(0)} className="mb-6 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-bold tracking-[0.22em] mb-1.5" style={{ color: "rgba(168,85,247,0.65)" }}>// DAILY MISSION BOARD</div>
                      <div className="text-2xl font-black tracking-tight text-white" style={{ textShadow: "0 0 30px rgba(168,85,247,0.25)" }}>QUEST DASHBOARD</div>
                      <div className="mt-1 text-sm text-white/45">{save.lastDayKey} · {completedCount}/{totalCount} complete</div>
                    </div>
                    {save.selectedPath && (
                      <div className="text-xs text-white/40">PATH: <span className="text-white/70">{save.selectedPath.name}</span></div>
                    )}
                  </motion.div>

                  <motion.div {...fadeUp(1)} className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${PURPLE}, ${MAGENTA})`, boxShadow: "0 0 8px rgba(168,85,247,0.6)" }}
                      animate={{ width: totalCount ? `${(completedCount / totalCount) * 100}%` : "0%" }}
                      transition={{ duration: 0.4 }}
                    />
                  </motion.div>

                  {/* Boss */}
                  {bossQuests.map((q, i) => {
                    const { xp: qxp, gold: qgold, mult } = rewardForQuest(q);
                    return (
                      <motion.div key={q.id} {...fadeUp(i + 2)} className="mb-4">
                        <div className="quest-boss">
                          <AnimatePresence>
                            {lastCompletedId === q.id && (
                              <motion.div className="pointer-events-none absolute inset-0 rounded-[20px]"
                                initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
                                style={{ background: "radial-gradient(circle, rgba(217,70,239,0.55) 0%, transparent 70%)", boxShadow: "0 0 50px rgba(217,70,239,0.5)" }}
                              />
                            )}
                          </AnimatePresence>
                          <div className="p-5 md:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="min-w-0 flex-1">
                                <div className="mb-3 flex items-center gap-2">
                                  <span className="text-[11px] font-bold tracking-widest" style={{ color: MAGENTA }}>★ BOSS GATE</span>
                                  {mult && mult > 1 && (
                                    <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px]" style={{ color: MAGENTA }}>PATH ×{mult}</span>
                                  )}
                                </div>
                                <div className="text-base font-semibold leading-snug text-white">{questFlavors[q.id] ?? q.title}</div>
                                <div className="mt-2 flex items-center gap-3 text-xs text-white/45">
                                  <span className="flex items-center gap-1"><Zap size={10} color={PURPLE} /> +{qxp} XP</span>
                                  <span className="flex items-center gap-1"><Coins size={10} color="#f59e0b" /> +{qgold} G</span>
                                </div>
                              </div>
                              <button onClick={() => toggleQuest(q.id)} disabled={locked}
                                className="shrink-0 rounded-xl border px-4 py-2.5 text-sm font-black tracking-widest transition-all disabled:opacity-40 neon-button"
                                style={{
                                  borderColor: q.completed ? "rgba(255,255,255,0.18)" : "rgba(217,70,239,0.50)",
                                  color: q.completed ? "rgba(255,255,255,0.55)" : MAGENTA,
                                  background: q.completed ? "rgba(255,255,255,0.05)" : "rgba(217,70,239,0.10)",
                                  boxShadow: q.completed ? "none" : "0 0 22px rgba(217,70,239,0.28)",
                                }}
                              >{q.completed ? "✓ CLEARED" : "ENTER GATE →"}</button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Elite */}
                  {eliteQuests.map((q, i) => {
                    const { xp: qxp, gold: qgold, mult } = rewardForQuest(q);
                    return (
                      <motion.div key={q.id} {...fadeUp(bossQuests.length + i + 2)} className="mb-3">
                        <div className="quest-elite">
                          <AnimatePresence>
                            {lastCompletedId === q.id && (
                              <motion.div className="pointer-events-none absolute inset-0 rounded-[18px]"
                                initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
                                style={{ background: "radial-gradient(circle, rgba(168,85,247,0.45) 0%, transparent 70%)" }}
                              />
                            )}
                          </AnimatePresence>
                          <button onClick={() => toggleQuest(q.id)} disabled={locked} className="w-full p-4 text-left disabled:opacity-40">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="mb-2 flex items-center gap-2">
                                  <span className="text-[11px] font-bold tracking-wider" style={{ color: PURPLE }}>◆ ELITE</span>
                                  {mult && mult > 1 && (
                                    <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px]" style={{ color: PURPLE }}>PATH ×{mult}</span>
                                  )}
                                </div>
                                <div className="text-sm text-white">{questFlavors[q.id] ?? q.title}</div>
                                <div className="mt-1.5 flex items-center gap-3 text-xs text-white/45">
                                  <span>+{qxp} XP</span><span>+{qgold} G</span>
                                </div>
                              </div>
                              <div className="shrink-0 text-xs" style={{ color: q.completed ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.3)" }}>
                                {q.completed ? "✓ DONE" : "PENDING"}
                              </div>
                            </div>
                            <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
                              <motion.div className="h-full rounded-full" style={{ background: PURPLE }}
                                animate={{ width: q.completed ? "100%" : "0%" }} transition={{ duration: 0.5 }} />
                            </div>
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Common */}
                  {commonQuests.length > 0 && (
                    <motion.div {...fadeUp(bossQuests.length + eliteQuests.length + 2)}>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {commonQuests.map((q, i) => {
                          const { xp: qxp, gold: qgold } = rewardForQuest(q);
                          return (
                            <motion.div key={q.id} {...fadeUp(bossQuests.length + eliteQuests.length + i + 2)}>
                              <div className="quest-common">
                                <AnimatePresence>
                                  {lastCompletedId === q.id && (
                                    <motion.div className="pointer-events-none absolute inset-0 rounded-[14px]"
                                      initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
                                      style={{ background: "radial-gradient(circle, rgba(168,85,247,0.35) 0%, transparent 70%)" }}
                                    />
                                  )}
                                </AnimatePresence>
                                <button onClick={() => toggleQuest(q.id)} disabled={locked} className="w-full p-3 text-left disabled:opacity-40">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                      <div className="mb-1 text-[10px] font-semibold tracking-widest text-white/35">COMMON</div>
                                      <div className="text-xs leading-snug text-white/80">{questFlavors[q.id] ?? q.title}</div>
                                      <div className="mt-1.5 text-[10px] text-white/35">+{qxp} XP · +{qgold} G</div>
                                    </div>
                                    <div className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border transition-all duration-200"
                                      style={{
                                        borderColor: q.completed ? "rgba(168,85,247,0.60)" : "rgba(255,255,255,0.16)",
                                        background: q.completed ? "rgba(168,85,247,0.22)" : "transparent",
                                        boxShadow: q.completed ? "0 0 10px rgba(168,85,247,0.35)" : "none",
                                      }}>
                                      {q.completed && <svg width="11" height="9" viewBox="0 0 11 9" fill="none"><path d="M1 4.5L4 7.5L10 1" stroke="rgba(168,85,247,0.95)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                                    </div>
                                  </div>
                                </button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* Great Quest */}
                  {save.decayActive && save.greatQuest && (
                    <motion.div {...fadeUp(bossQuests.length + eliteQuests.length + commonQuests.length + 2)} className="mt-4">
                      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold" style={{ color: RED }}>SYSTEM DECAY ACTIVE</div>
                            <div className="mt-1 text-sm text-white/80">{save.greatQuest.title}</div>
                            <div className="mt-2 text-xs text-white/50">+{save.greatQuest.xp} XP · +{save.greatQuest.gold} G · Restores neon effects</div>
                          </div>
                          <button disabled={locked} onClick={completeGreatQuest}
                            className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-40 neon-button"
                            style={{ color: PURPLE }}>Complete</button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </section>

                <motion.div {...fadeUp(0)} className="mb-12 h-px bg-white/6" />

                {/* ── SHOP ───────────────────────────────────────────────── */}
                <section id="shop" className="mb-24">
                  <motion.div {...fadeUp(0)} className="mb-6">
                    <div className="text-[10px] font-bold tracking-[0.22em] mb-1.5" style={{ color: "rgba(217,70,239,0.65)" }}>// EQUIPMENT STORE</div>
                    <div className="text-2xl font-black tracking-tight text-white" style={{ textShadow: "0 0 30px rgba(217,70,239,0.22)" }}>ARMORY</div>
                    <div className="mt-1 text-sm text-white/45">Spend Gold on gear. Rarity increases glow.</div>
                  </motion.div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {ITEM_POOL.map((item, i) => {
                      const owned = save.inventory.ownedIds.includes(item.id);
                      const isEquipped = save.inventory.equipped[item.slot] === item.id;
                      return (
                        <motion.div key={item.id} {...fadeUp(i + 1)}>
                          <div className={["rounded-2xl border border-white/10 bg-black/45 p-4 backdrop-blur-xl h-full", save.rusted ? "item-rusted" : rarityToGlowClass(item.rarity)].join(" ")}>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1">
                                <div className="text-sm font-semibold text-white">{item.name}</div>
                                <div className="mt-1 text-xs text-white/55">{item.desc}</div>
                                <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                                  <span className="rounded-lg border border-white/10 bg-black/40 px-2 py-1 text-white/65">{item.slot}</span>
                                  <span className="rounded-lg border border-white/10 bg-black/40 px-2 py-1" style={{ color: item.rarity === "Rare" ? MAGENTA : PURPLE }}>{item.rarity}</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-xs text-white/45">Cost</div>
                                <div className="flex items-center gap-1">
                                  <Coins size={11} color="#f59e0b" />
                                  <span className="text-sm font-semibold text-white">{item.cost}</span>
                                </div>
                              </div>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {!owned ? (
                                <button disabled={locked || save.gold < item.cost} onClick={() => buyItem(item.id)}
                                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-40 neon-button"
                                  style={{ color: PURPLE }}>Buy</button>
                              ) : (
                                <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/75">Owned</span>
                              )}
                              {owned && (
                                <button disabled={locked || isEquipped} onClick={() => equipItem(item.id)}
                                  className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm hover:bg-white/5 disabled:opacity-40"
                                  style={{ color: isEquipped ? "rgba(255,255,255,0.55)" : MAGENTA }}>
                                  {isEquipped ? "Equipped" : "Equip"}
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </section>

                <motion.div {...fadeUp(0)} className="mb-12 h-px bg-white/6" />

                {/* ── CHARACTER ──────────────────────────────────────────── */}
                <section id="character" className="mb-24">
                  <motion.div {...fadeUp(0)} className="mb-6">
                    <div className="text-[10px] font-bold tracking-[0.22em] mb-1.5" style={{ color: "rgba(68,94,242,0.75)" }}>// HUNTER PROFILE</div>
                    <div className="text-2xl font-black tracking-tight text-white" style={{ textShadow: "0 0 30px rgba(68,94,242,0.20)" }}>CHARACTER</div>
                    <div className="mt-1 text-sm text-white/45">Your loadout reflects your discipline.</div>
                  </motion.div>
                  <div className="grid gap-4 md:grid-cols-3 mb-4">
                    {SLOT_TYPES.map((slot, i) => {
                      const id = save.inventory.equipped[slot];
                      const item = ITEM_POOL.find((it) => it.id === id);
                      return (
                        <motion.div key={slot} {...fadeUp(i + 1)}>
                          <div className={["rounded-2xl border border-white/10 bg-black/45 p-4", item ? (save.rusted ? "item-rusted" : rarityToGlowClass(item.rarity)) : ""].join(" ")}>
                            <div className="mb-3 flex items-center gap-1.5 text-xs text-white/45">
                              {slot === "Weapon" ? <Sword size={12} /> : slot === "Armor" ? <Shield size={12} /> : <Gem size={12} />}
                              {slot}
                            </div>
                            <div className="text-sm font-medium text-white">{item?.name ?? "—"}</div>
                            <div className="mt-1 text-xs text-white/45">{item?.rarity ?? "Empty slot"}</div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                  <motion.div {...fadeUp(4)}>
                    <div className="rounded-2xl border border-white/10 bg-black/50 p-4">
                      <div className="mb-3 text-sm text-white/75">Owned Items ({ownedItems.length})</div>
                      {ownedItems.length ? (
                        <div className="grid gap-2 md:grid-cols-2">
                          {ownedItems.map((it, i) => (
                            <motion.div key={it.id} {...fadeUp(i + 5)}>
                              <div className={["rounded-xl border border-white/10 bg-black/45 p-3", save.rusted ? "item-rusted" : rarityToGlowClass(it.rarity)].join(" ")}>
                                <div className="text-sm text-white">{it.name}</div>
                                <div className="mt-1 text-xs text-white/55">
                                  {it.slot} · <span style={{ color: it.rarity === "Rare" ? MAGENTA : PURPLE }}>{it.rarity}</span>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-sm text-white/35">Buy gear in the Armory.</div>
                      )}
                    </div>
                  </motion.div>
                </section>

                <motion.div {...fadeUp(0)} className="mb-12 h-px bg-white/6" />

                {/* ── SYSTEM STATUS ───────────────────────────────────────── */}
                <section id="system">
                  <motion.div {...fadeUp(0)} className="mb-6">
                    <div className="text-2xl font-black tracking-tight text-white">SYSTEM STATUS</div>
                    <div className="mt-1 text-sm text-white/45">Profile diagnostics and runtime state.</div>
                  </motion.div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {([
                      { title: "Profile", accent: PURPLE, content: (
                        <>
                          <div className="text-xs text-white/55">Age</div>
                          <div className="text-sm text-white">{save.profile?.age || "—"}</div>
                          <div className="mt-2 text-xs text-white/55">Occupation</div>
                          <div className="text-sm text-white">{save.profile?.occupation || "—"}</div>
                          <div className="mt-2 text-xs text-white/55">Category</div>
                          <div className="text-sm text-white">{save.profile?.category || "—"}</div>
                        </>
                      )},
                      { title: "Focus Areas", accent: MAGENTA, content: (
                        <ol className="space-y-1 text-sm">
                          {save.profile?.focusAreas?.length
                            ? save.profile.focusAreas.map((f, i) => (
                                <li key={i} className="text-white/85"><span className="text-white/45">{i + 1}.</span> {f}</li>
                              ))
                            : <li className="text-white/35">—</li>}
                        </ol>
                      )},
                      { title: "Job Path", accent: MAGENTA, content: (
                        <>
                          <div className="text-sm text-white/85">
                            {save.selectedPath?.name ?? (save.pathUnlocked ? "Unlocked — choose now" : "Locked (Level 10)")}
                          </div>
                          <div className="mt-2 text-xs text-white/45">
                            {save.selectedPath?.vibe ?? "Paths apply reward multipliers to matching quest tags."}
                          </div>
                        </>
                      )},
                      { title: "Corruption State", accent: RED, content: (
                        <>
                          <div className="flex items-center gap-2 text-sm" style={{ color: locked ? RED : "rgba(255,255,255,0.75)" }}>
                            {locked && <Skull size={14} />}
                            {locked ? "ACTIVE (UI LOCKED)" : "Inactive"}
                          </div>
                          <div className="mt-2 text-xs text-white/45">
                            Failure streak: <span style={{ color: save.failureDays >= 5 ? RED : "rgba(255,255,255,0.65)" }}>{save.failureDays}</span> / 5
                          </div>
                        </>
                      )},
                    ] as const).map(({ title, accent, content }, i) => (
                      <motion.div key={title} {...fadeUp(i + 1)}>
                        <InfoCard title={title} accent={accent} glow={!save.rusted}>{content}</InfoCard>
                      </motion.div>
                    ))}
                  </div>
                  {save.decayActive && (
                    <motion.div {...fadeUp(5)} className="mt-3">
                      <InfoCard title="System Decay" accent={RED} glow={false}>
                        <div className="text-sm text-white/75">Rusted items: glow disabled. Gold reduced by 20%.</div>
                        <div className="mt-2 text-xs text-white/45">Complete the Great Quest in the Dashboard to restore Light.</div>
                      </InfoCard>
                    </motion.div>
                  )}
                  <motion.div {...fadeUp(6)} className="mt-4">
                    <button
                      onClick={handleLogout}
                      className="w-full py-2 rounded border border-white/10 bg-white/5 text-xs text-white/40 hover:text-white/60 hover:border-white/20 transition-colors tracking-widest uppercase"
                    >
                      LOGOUT
                    </button>
                  </motion.div>
                </section>
              </>
            ) : (
              /* Not yet onboarded — show system section only */
              <section id="system">
                <motion.div {...fadeUp(0)} className="mb-6">
                  <div className="text-2xl font-black tracking-tight text-white">SYSTEM STATUS</div>
                  <div className="mt-1 text-sm text-white/45">Profile diagnostics and initialization state.</div>
                </motion.div>
                <motion.div {...fadeUp(1)} className="mb-4">
                  <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
                    <div className="mb-2 text-xs tracking-widest text-white/45">INITIALIZATION IN PROGRESS</div>
                    <div className="text-sm text-white/65">
                      Complete the chat interview in <span style={{ color: PURPLE }}>The System</span> panel on the right to unlock quests. The AI will ask for your age, occupation, and 3 focus areas.
                    </div>
                  </div>
                </motion.div>
                <div className="grid gap-3 md:grid-cols-2">
                  {([
                    { title: "Profile", accent: PURPLE, content: (
                      <>
                        <div className="text-xs text-white/55">Age</div>
                        <div className="text-sm text-white">{save.profile?.age || "—"}</div>
                        <div className="mt-2 text-xs text-white/55">Occupation</div>
                        <div className="text-sm text-white">{save.profile?.occupation || "—"}</div>
                      </>
                    )},
                    { title: "Focus Areas", accent: MAGENTA, content: (
                      <ol className="space-y-1 text-sm">
                        {save.profile?.focusAreas?.length
                          ? save.profile.focusAreas.map((f, i) => (
                              <li key={i} className="text-white/85"><span className="text-white/45">{i + 1}.</span> {f}</li>
                            ))
                          : <li className="text-white/35">—</li>}
                      </ol>
                    )},
                  ] as const).map(({ title, accent, content }, i) => (
                    <motion.div key={title} {...fadeUp(i + 2)}>
                      <InfoCard title={title} accent={accent} glow={false}>{content}</InfoCard>
                    </motion.div>
                  ))}
                </div>
                <motion.div {...fadeUp(4)} className="mt-4">
                  <button
                    onClick={handleLogout}
                    className="w-full py-2 rounded border border-white/10 bg-white/5 text-xs text-white/40 hover:text-white/60 hover:border-white/20 transition-colors tracking-widest uppercase"
                  >
                    LOGOUT
                  </button>
                </motion.div>
              </section>
            )}
          </main>
        </>
      )}
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
function InfoCard({ title, accent, glow, children }: { title: string; accent: string; glow: boolean; children: React.ReactNode }) {
  return (
    <div className={["relative rounded-2xl border border-white/10 bg-black/45 p-4 backdrop-blur-xl overflow-hidden", glow ? "glow-common" : ""].join(" ")}>
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${accent}55, transparent)` }} />
      <div className="flex items-center gap-1.5 mb-2">
        <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: accent, boxShadow: `0 0 6px ${accent}` }} />
        <div className="text-[10px] font-bold tracking-[0.18em] uppercase" style={{ color: `${accent}bb` }}>{title}</div>
      </div>
      <div>{children}</div>
    </div>
  );
}
