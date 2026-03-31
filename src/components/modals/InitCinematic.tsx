"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ARCHETYPES, PARTICLES, VERSION } from "@/lib/game/constants";

interface InitCinematicProps {
  visible: boolean;
  selectedArchetype: "power" | "wealth" | "ascension" | null;
  lastDayKey: string;
  onSelectArchetype: (id: "power" | "wealth" | "ascension") => void;
  onDismiss: () => void;
  PURPLE: string;
}

export function InitCinematic({
  visible,
  selectedArchetype,
  lastDayKey,
  onSelectArchetype,
  onDismiss,
  PURPLE,
}: InitCinematicProps) {
  return (
    <AnimatePresence>
      {visible && (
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
                <div key={id} onClick={() => onSelectArchetype(id)} className={["init-path-card", selectedArchetype === id ? "selected" : ""].join(" ")}>
                  <Icon size={24} color={selectedArchetype === id ? PURPLE : "rgba(255,255,255,0.35)"} style={{ margin: "0 auto 10px" }} />
                  <div className="mb-1.5 text-xs font-bold tracking-widest" style={{ color: selectedArchetype === id ? PURPLE : "rgba(255,255,255,0.65)" }}>{label}</div>
                  <div className="text-[11px] leading-relaxed text-white/35">{sub}</div>
                </div>
              ))}
            </div>
            <button className="init-cta" onClick={onDismiss}>INITIALIZE AWAKENING →</button>
            <div className="mt-8 text-[10px] tracking-widest text-white/18">LIMITLESS.IO v{VERSION}.0 // {lastDayKey}</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default InitCinematic;
