"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sword, Shield, Gem } from "lucide-react";
import { ITEM_POOL, SLOT_TYPES } from "@/lib/game/constants";
import { rarityToGlowClass, fadeUp } from "@/lib/game/helpers";
import type { Item } from "@/lib/game/types";
import { InfoCard } from "@/components/ui/InfoCard";

interface CharacterScreenProps {
  ownedIds: string[];
  equipped: Partial<Record<string, string>>;
  rusted: boolean;
  PURPLE: string;
  MAGENTA: string;
}

export function CharacterScreen({ ownedIds, equipped, rusted, PURPLE, MAGENTA }: CharacterScreenProps) {
  const ownedItems = ITEM_POOL.filter((i) => ownedIds.includes(i.id));

  return (
    <section id="character" className="mb-24">
      <motion.div {...fadeUp(0)} className="mb-6">
        <div className="text-[10px] font-bold tracking-[0.22em] mb-1.5" style={{ color: "rgba(68,94,242,0.75)" }}>// HUNTER PROFILE</div>
        <div className="text-2xl font-black tracking-tight text-white" style={{ textShadow: "0 0 30px rgba(68,94,242,0.20)" }}>CHARACTER</div>
        <div className="mt-1 text-sm text-white/45">Your loadout reflects your discipline.</div>
      </motion.div>
      <div className="grid gap-4 md:grid-cols-3 mb-4">
        {SLOT_TYPES.map((slot, i) => {
          const id = equipped[slot];
          const item = ITEM_POOL.find((it) => it.id === id);
          return (
            <motion.div key={slot} {...fadeUp(i + 1)}>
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
      <motion.div {...fadeUp(4)}>
        <div className="rounded-2xl border border-white/10 bg-black/50 p-4">
          <div className="mb-3 text-sm text-white/75">Owned Items ({ownedItems.length})</div>
          {ownedItems.length ? (
            <div className="grid gap-2 md:grid-cols-2">
              {ownedItems.map((it: Item, i: number) => (
                <motion.div key={it.id} {...fadeUp(i + 5)}>
                  <div className={["rounded-xl border border-white/10 bg-black/45 p-3", rusted ? "item-rusted" : rarityToGlowClass(it.rarity)].join(" ")}>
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
  );
}

export default CharacterScreen;
