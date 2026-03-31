"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Quest } from "@/lib/game/types";

interface CorruptionLockdownProps {
  visible: boolean;
  penaltyQuest: Quest | undefined;
  failureDays: number;
  decayActive: boolean;
  wardenMsg: string;
  onComplete: () => void;
  RED: string;
}

export function CorruptionLockdown({
  visible,
  penaltyQuest,
  failureDays,
  decayActive,
  wardenMsg,
  onComplete,
  RED,
}: CorruptionLockdownProps) {
  return (
    <AnimatePresence>
      {visible && (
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
                  Failures: <span style={{ color: RED }}>{failureDays}</span>
                  {decayActive && <div className="mt-1 text-white/60">Decay: ACTIVE</div>}
                </div>
              </div>
              <div className="mt-5 rounded-2xl border border-white/10 bg-black/60 p-4">
                <div className="text-sm font-semibold text-white">Penalty Quest</div>
                <div className="mt-2 text-sm text-white/80">{penaltyQuest?.title ?? "—"}</div>
                <div className="mt-2 text-xs text-white/60">Rewards: +{penaltyQuest?.xp ?? 0} XP · +{penaltyQuest?.gold ?? 0} Gold</div>
                <button onClick={onComplete} className="mt-4 w-full rounded-2xl border border-white/10 bg-red-500/15 px-4 py-3 text-sm font-semibold text-white hover:bg-red-500/20">
                  Penalty Quest Complete
                </button>
                {decayActive && penaltyQuest && (
                  <div className="mt-3 text-xs text-white/50">Decay persists until Great Quest is completed below.</div>
                )}
              </div>
              <div className="mt-4 text-xs text-white/40">Lockdown disables every control except this button.</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CorruptionLockdown;
