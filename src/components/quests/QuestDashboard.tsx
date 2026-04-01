"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Coins } from "lucide-react";
import { fadeUp, applyMultiplier } from "@/lib/game/helpers";
import type { Quest, JobPath } from "@/lib/game/types";

interface QuestDashboardProps {
  quests: Quest[];
  questFlavors: Record<string, string>;
  lastCompletedId: string | null;
  lastDayKey: string;
  selectedPath: JobPath | undefined;
  penaltyActive: boolean;
  decayActive: boolean;
  greatQuest: Quest | undefined;
  onToggleQuest: (id: string) => void;
  onCompleteGreatQuest: () => void;
}

function rewardForQuest(q: Quest, selectedPath: JobPath | undefined) {
  const mult = selectedPath?.multipliers?.[q.tag];
  return { xp: applyMultiplier(q.xp, mult), gold: applyMultiplier(q.gold, mult), mult };
}

export function QuestDashboard({
  quests,
  questFlavors,
  lastCompletedId,
  lastDayKey,
  selectedPath,
  penaltyActive,
  decayActive,
  greatQuest,
  onToggleQuest,
  onCompleteGreatQuest,
}: QuestDashboardProps) {
  const locked = penaltyActive;
  const completedCount = quests.filter((q) => q.completed).length;
  const totalCount = quests.length;

  const bossQuests  = quests.filter((q) => q.tier === "boss");
  const eliteQuests = quests.filter((q) => q.tier === "elite");
  const commonQuests = quests.filter((q) => q.tier === "common");

  return (
    <section id="quests" className="mb-24">
      <motion.div {...fadeUp(0)} className="relative mb-6 flex flex-wrap items-end justify-between gap-3">
        {/* Radial glow */}
        <div className="absolute -top-8 left-0 w-48 h-24 bg-[#a855f7]/5 blur-3xl rounded-full pointer-events-none" aria-hidden="true" />
        <div>
          <div className="text-[10px] font-bold tracking-[0.22em] mb-1.5 text-[var(--color-purple)]/65">// DAILY MISSION BOARD</div>
          <div className="text-2xl font-black tracking-tight text-white" style={{ textShadow: "0 0 30px rgba(168,85,247,0.25)" }}>QUEST DASHBOARD</div>
          <div className="mt-1 text-sm text-white/45">{lastDayKey} · {completedCount}/{totalCount} complete</div>
        </div>
        {selectedPath && (
          <div className="text-xs text-white/40">PATH: <span className="text-white/70">{selectedPath.name}</span></div>
        )}
      </motion.div>

      <motion.div {...fadeUp(1)} className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full"
          style={{ background: "linear-gradient(90deg, var(--color-purple), var(--color-magenta))", boxShadow: "0 0 8px rgba(168,85,247,0.6)" }}
          animate={{ width: totalCount ? `${(completedCount / totalCount) * 100}%` : "0%" }}
          transition={{ duration: 0.4 }}
        />
      </motion.div>

      {/* Boss */}
      {bossQuests.map((q, i) => {
        const { xp: qxp, gold: qgold, mult } = rewardForQuest(q, selectedPath);
        return (
          <motion.div key={q.id} {...fadeUp(i + 2)} className="mb-4">
            {/* Outer wrapper with gradient glow */}
            <div className="relative w-full overflow-hidden rounded-2xl p-[1px] group cursor-pointer transition-transform duration-300 hover:-translate-y-1">
              {/* Animated glow layer */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#a855f7] to-[#d946ef] opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              {/* Inner card */}
              <div className="relative quest-boss">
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
                        <span className="text-[11px] font-bold tracking-widest text-[var(--color-magenta)]">★ BOSS GATE</span>
                        {mult && mult > 1 && (
                          <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-[var(--color-magenta)]">PATH ×{mult}</span>
                        )}
                      </div>
                      <div className="text-base font-semibold leading-snug text-white">{questFlavors[q.id] ?? q.title}</div>
                      <div className="mt-2 flex items-center gap-3 text-xs text-white/45">
                        <span className="flex items-center gap-1"><Zap size={10} className="text-[var(--color-purple)]" /> +{qxp} XP</span>
                        <span className="flex items-center gap-1"><Coins size={10} className="text-[var(--color-gold)]" /> +{qgold} G</span>
                      </div>
                    </div>
                    <button onClick={() => onToggleQuest(q.id)} disabled={locked}
                      className="shrink-0 rounded-xl border px-4 py-2.5 text-sm font-black tracking-widest transition-all disabled:opacity-40 neon-button"
                      style={{
                        borderColor: q.completed ? "rgba(255,255,255,0.18)" : "rgba(217,70,239,0.50)",
                        color: q.completed ? "rgba(255,255,255,0.55)" : "var(--color-magenta)",
                        background: q.completed ? "rgba(255,255,255,0.05)" : "rgba(217,70,239,0.10)",
                        boxShadow: q.completed ? "none" : "0 0 22px rgba(217,70,239,0.28)",
                      }}
                    >{q.completed ? "✓ CLEARED" : "ENTER GATE →"}</button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Elite */}
      {eliteQuests.map((q, i) => {
        const { xp: qxp, gold: qgold, mult } = rewardForQuest(q, selectedPath);
        return (
          <motion.div key={q.id} {...fadeUp(bossQuests.length + i + 2)} className="mb-3">
            {/* Outer wrapper with gradient glow */}
            <div className="relative w-full overflow-hidden rounded-2xl p-[1px] group cursor-pointer transition-transform duration-300 hover:-translate-y-1">
              {/* Animated glow layer */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#a855f7] to-[#d946ef] opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              {/* Inner card */}
              <div className="relative quest-elite">
                <AnimatePresence>
                  {lastCompletedId === q.id && (
                    <motion.div className="pointer-events-none absolute inset-0 rounded-[18px]"
                      initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
                      style={{ background: "radial-gradient(circle, rgba(168,85,247,0.45) 0%, transparent 70%)" }}
                    />
                  )}
                </AnimatePresence>
                <button onClick={() => onToggleQuest(q.id)} disabled={locked} className="w-full p-4 text-left disabled:opacity-40">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="text-[11px] font-bold tracking-wider text-[var(--color-purple)]">◆ ELITE</span>
                        {mult && mult > 1 && (
                          <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-[var(--color-purple)]">PATH ×{mult}</span>
                        )}
                      </div>
                      <div className="text-sm text-white">{questFlavors[q.id] ?? q.title}</div>
                      <div className="mt-1.5 flex items-center gap-3 text-xs text-white/45">
                        <span>+{qxp} XP</span><span>+{qgold} G</span>
                      </div>
                    </div>
                    <div className={`shrink-0 text-xs ${q.completed ? "text-white/65" : "text-white/30"}`}>
                      {q.completed ? "✓ DONE" : "PENDING"}
                    </div>
                  </div>
                  <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div className="h-full rounded-full bg-[var(--color-purple)]"
                      animate={{ width: q.completed ? "100%" : "0%" }} transition={{ duration: 0.5 }} />
                  </div>
                </button>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Common */}
      {commonQuests.length > 0 && (
        <motion.div {...fadeUp(bossQuests.length + eliteQuests.length + 2)}>
          <div className="grid gap-2 sm:grid-cols-2">
            {commonQuests.map((q, i) => {
              const { xp: qxp, gold: qgold } = rewardForQuest(q, selectedPath);
              return (
                <motion.div key={q.id} {...fadeUp(bossQuests.length + eliteQuests.length + i + 2)}>
                  {/* Outer wrapper with gradient glow */}
                  <div className="relative w-full overflow-hidden rounded-2xl p-[1px] group cursor-pointer transition-transform duration-300 hover:-translate-y-1">
                    {/* Animated glow layer */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#a855f7] to-[#d946ef] opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                    {/* Inner card */}
                    <div className="relative quest-common">
                      <AnimatePresence>
                        {lastCompletedId === q.id && (
                          <motion.div className="pointer-events-none absolute inset-0 rounded-[14px]"
                            initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
                            style={{ background: "radial-gradient(circle, rgba(168,85,247,0.35) 0%, transparent 70%)" }}
                          />
                        )}
                      </AnimatePresence>
                      <button onClick={() => onToggleQuest(q.id)} disabled={locked} className="w-full p-3 text-left disabled:opacity-40">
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
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Great Quest */}
      {decayActive && greatQuest && (
        <motion.div {...fadeUp(bossQuests.length + eliteQuests.length + commonQuests.length + 2)} className="mt-4">
          <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-[var(--color-red)]">SYSTEM DECAY ACTIVE</div>
                <div className="mt-1 text-sm text-white/80">{greatQuest.title}</div>
                <div className="mt-2 text-xs text-white/50">+{greatQuest.xp} XP · +{greatQuest.gold} G · Restores neon effects</div>
              </div>
              <button disabled={locked} onClick={onCompleteGreatQuest}
                className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-40 neon-button text-[var(--color-purple)]">Complete</button>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}

export default QuestDashboard;
