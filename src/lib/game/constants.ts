// ── Game Constants ────────────────────────────────────────────────────────────
import type { Item } from "./types";
import { Target, Coins, Star, LayoutDashboard, ShoppingBag, User, Terminal } from "lucide-react";

export const STORAGE_KEY = "limitless.io.save.v1";
export const INTRO_KEY = "limitless.io.intro.seen";
export const VERSION = 1;

export const ITEM_POOL: Item[] = [
  { id: "itm_001", name: "Glint Dagger",                rarity: "Common",    cost: 40,  slot: "Weapon",  desc: "Lightweight. Reliable. No excuses." },
  { id: "itm_002", name: "Rune Notebook",               rarity: "Common",    cost: 45,  slot: "Trinket", desc: "Improves memory through rituals (notes)." },
  { id: "itm_003", name: "Magenta Sigil",               rarity: "Rare",      cost: 120, slot: "Trinket", desc: "Rare focus amplifier. Shifts attention instantly." },
  { id: "itm_004", name: "Neon Bastion",                rarity: "Rare",      cost: 140, slot: "Armor",   desc: "Defensive routines. Blocks chaos." },
  { id: "itm_005", name: "Violet Crown",                rarity: "Epic",      cost: 260, slot: "Armor",   desc: "Epic discipline aura. Your posture changes." },
  { id: "itm_006", name: "Astral Draftblade",           rarity: "Epic",      cost: 280, slot: "Weapon",  desc: "Precision work. Clean lines. No jitter." },
  { id: "itm_007", name: "Legend Relic: Limitless Core",rarity: "Legendary", cost: 520, slot: "Trinket", desc: "A system within the System. Restores resolve." },
  { id: "itm_008", name: "Legend Weapon: Night Prism",  rarity: "Legendary", cost: 560, slot: "Weapon",  desc: "Turns time into progress. Unforgiving." },
];

export const SLOT_TYPES = ["Weapon", "Armor", "Trinket"] as const;
export const SIGIL_TYPES = ["blade", "wolf", "crown"] as const;

export const ARCHETYPES = [
  { id: "power"     as const, Icon: Target, label: "POWER",     sub: "Forge your strength through relentless discipline." },
  { id: "wealth"    as const, Icon: Coins,  label: "WEALTH",    sub: "Convert daily effort into compounding resources." },
  { id: "ascension" as const, Icon: Star,   label: "ASCENSION", sub: "Transcend limits. Become something greater." },
];

export const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${4 + i * 7}%`,
  delay: `${i * 0.55}s`,
  duration: `${6 + (i % 4)}s`,
}));

export const NAV_ITEMS = [
  { id: "quests",    Icon: LayoutDashboard, label: "Dashboard" },
  { id: "shop",      Icon: ShoppingBag,     label: "Armory" },
  { id: "character", Icon: User,            label: "Character" },
  { id: "system",    Icon: Terminal,        label: "System" },
] as const;
