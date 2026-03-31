"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { JobPath } from "@/lib/game/types";

interface JobSelectionModalProps {
  visible: boolean;
  paths: JobPath[];
  catalystIntro: string;
  occupation: string;
  locked: boolean;
  onSelectPath: (p: JobPath) => void;
  PURPLE: string;
  MAGENTA: string;
  HUD_GLOW: string;
  HUD_GLOW_SOFT: string;
}

export function JobSelectionModal({
  visible,
  paths,
  catalystIntro,
  occupation,
  locked,
  onSelectPath,
  PURPLE,
  MAGENTA,
  HUD_GLOW,
  HUD_GLOW_SOFT,
}: JobSelectionModalProps) {
  return (
    <AnimatePresence>
      {visible && !locked && (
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
              The System analyzed your occupation: <span className="text-white">{occupation}</span>
            </div>
            {catalystIntro && (
              <div className="mt-3 rounded-xl border border-white/8 bg-white/4 px-4 py-3 text-xs leading-relaxed text-white/60 whitespace-pre-line">
                {catalystIntro}
              </div>
            )}
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {paths.slice(0, 3).map((p) => (
                <button key={p.id} onClick={() => onSelectPath(p)}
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
  );
}

export default JobSelectionModal;
