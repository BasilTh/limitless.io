"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sword, Shield, Gem } from "lucide-react";
import { ITEM_POOL, SLOT_TYPES } from "@/lib/game/constants";
import { rarityToGlowClass, fadeUp } from "@/lib/game/helpers";
import type { Item } from "@/lib/game/types";
import { Avatar } from "@/app/character/Avatar";
import { AvatarOverlays } from "@/app/character/AvatarOverlays";

export type AppearanceKey = "base" | "face" | "outfit" | "weapon" | "trinket";

export interface CharacterScreenProps {
  equipped: Partial<Record<"Weapon" | "Armor" | "Trinket", string>>;
  ownedIds: string[];
  rusted: boolean;
  itemPool?: Array<{
    id: string;
    name: string;
    slot: "Weapon" | "Armor" | "Trinket";
    rarity: "Common" | "Rare" | "Epic" | "Legendary";
    desc: string;
    cost: number;
  }>;
  /** Persisted appearance from save.profile.appearance — passed to Avatar for visual rendering */
  appearance?: { base: string; face: string; outfit: string };
  /** Called whenever the internal equippedAppearance state changes — used by The Awakening screen (plan 04-04) */
  onAppearanceChange?: (appearance: Record<AppearanceKey, string>) => void;
}

export function CharacterScreen({ ownedIds, equipped, rusted, itemPool = ITEM_POOL, appearance, onAppearanceChange }: CharacterScreenProps) {
  const [equippedAppearance, setEquippedAppearance] = useState<Record<AppearanceKey, string>>({
    base: "default",
    face: "default",
    outfit: "default",
    weapon: "none",
    trinket: "none",
  });

  const updateAppearance = React.useCallback(
    (updates: Partial<Record<AppearanceKey, string>>) => {
      setEquippedAppearance((prev) => {
        const next = { ...prev, ...updates };
        onAppearanceChange?.(next);
        return next;
      });
    },
    [onAppearanceChange],
  );
  const ownedItems = itemPool.filter((i) => ownedIds.includes(i.id));

  // Build itemPool shape expected by AvatarOverlays
  const overlayItemPool = itemPool.map((i) => ({
    id: i.id,
    slot: i.slot,
    rarity: i.rarity,
  }));

  return (
    <section id="character" className="mb-32">
      {/* Section header */}
      <motion.div {...fadeUp(0)} className="relative mb-8">
        {/* Radial glow */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-64 h-32 bg-[#a855f7]/5 blur-3xl rounded-full pointer-events-none" aria-hidden="true" />
        <div className="text-[10px] font-bold tracking-[0.22em] mb-1.5 text-[var(--color-blue)]/75">// HUNTER PROFILE</div>
        <div className="text-2xl font-black tracking-tight text-white" style={{ textShadow: "0 0 30px rgba(68,94,242,0.20)" }}>CHARACTER</div>
        <div className="mt-1 text-sm text-white/45">Your loadout reflects your discipline.</div>
      </motion.div>

      {/* Avatar panel — centrepiece compositing Avatar + AvatarOverlays */}
      <motion.div {...fadeUp(1)} className="mb-6 flex justify-center">
        <div className="relative">
          <Avatar equipped={equipped} rusted={rusted} appearance={appearance} />
          <AvatarOverlays equipped={equipped} rusted={rusted} itemPool={overlayItemPool} />
        </div>
      </motion.div>

      {/* Equipment slots grid — 3 cols */}
      <div className="grid gap-5 md:grid-cols-3 mb-4">
        {SLOT_TYPES.map((slot, i) => {
          const id = equipped[slot];
          const item = itemPool.find((it) => it.id === id);
          return (
            <motion.div key={slot} {...fadeUp(i + 2)}>
              <div className={["rounded-2xl border border-white/10 bg-black/45 p-4", item ? (rusted ? "item-rusted" : rarityToGlowClass(item.rarity)) : ""].join(" ")}>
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

      {/* Owned items panel */}
      <motion.div {...fadeUp(6)}>
        <div className="rounded-2xl border border-white/10 bg-black/50 p-4">
          <div className="mb-3 text-sm text-white/75">Owned Items ({ownedItems.length})</div>
          {ownedItems.length ? (
            <div className="grid gap-2 md:grid-cols-2">
              {ownedItems.map((it: Item, i: number) => (
                <motion.div key={it.id} {...fadeUp(i + 7)}>
                  <div className={["rounded-xl border border-white/10 bg-black/45 p-3", rusted ? "item-rusted" : rarityToGlowClass(it.rarity)].join(" ")}>
                    <div className="text-sm text-white">{it.name}</div>
                    <div className="mt-1 text-xs text-white/55">
                      {it.slot} · <span className={it.rarity === "Rare" ? "text-[var(--color-magenta)]" : "text-[var(--color-purple)]"}>{it.rarity}</span>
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
  );
}

export default CharacterScreen;
