"use client";

import React from "react";
import { motion } from "framer-motion";
import { Coins } from "lucide-react";
import { ITEM_POOL } from "@/lib/game/constants";
import { rarityToGlowClass, fadeUp } from "@/lib/game/helpers";
import type { Item } from "@/lib/game/types";

interface ArmoryProps {
  ownedIds: string[];
  equipped: Partial<Record<string, string>>;
  gold: number;
  penaltyActive: boolean;
  rusted: boolean;
  onBuy: (itemId: string) => void;
  onEquip: (itemId: string) => void;
  PURPLE: string;
  MAGENTA: string;
}

export function Armory({
  ownedIds,
  equipped,
  gold,
  penaltyActive,
  rusted,
  onBuy,
  onEquip,
  PURPLE,
  MAGENTA,
}: ArmoryProps) {
  const locked = penaltyActive;

  return (
    <section id="shop" className="mb-24">
      <motion.div {...fadeUp(0)} className="mb-6">
        <div className="text-[10px] font-bold tracking-[0.22em] mb-1.5" style={{ color: "rgba(217,70,239,0.65)" }}>// EQUIPMENT STORE</div>
        <div className="text-2xl font-black tracking-tight text-white" style={{ textShadow: "0 0 30px rgba(217,70,239,0.22)" }}>ARMORY</div>
        <div className="mt-1 text-sm text-white/45">Spend Gold on gear. Rarity increases glow.</div>
      </motion.div>
      <div className="grid gap-4 md:grid-cols-2">
        {ITEM_POOL.map((item: Item, i: number) => {
          const owned = ownedIds.includes(item.id);
          const isEquipped = equipped[item.slot] === item.id;
          return (
            <motion.div key={item.id} {...fadeUp(i + 1)}>
              <div className={["rounded-2xl border border-white/10 bg-black/45 p-4 backdrop-blur-xl h-full", rusted ? "item-rusted" : rarityToGlowClass(item.rarity)].join(" ")}>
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
                    <button disabled={locked || gold < item.cost} onClick={() => onBuy(item.id)}
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-40 neon-button"
                      style={{ color: PURPLE }}>Buy</button>
                  ) : (
                    <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/75">Owned</span>
                  )}
                  {owned && (
                    <button disabled={locked || isEquipped} onClick={() => onEquip(item.id)}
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
  );
}

export default Armory;
