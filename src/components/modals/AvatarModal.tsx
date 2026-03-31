"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sword, Zap, Crown } from "lucide-react";
import type { AvatarSigil } from "@/lib/game/types";
import { SIGIL_TYPES } from "@/lib/game/constants";

interface AvatarModalProps {
  visible: boolean;
  avatarInput: string;
  sigilChoice: AvatarSigil;
  PURPLE: string;
  onAvatarInputChange: (v: string) => void;
  onSigilChange: (s: AvatarSigil) => void;
  onConfirm: () => void;
}

export function AvatarModal({
  visible,
  avatarInput,
  sigilChoice,
  PURPLE,
  onAvatarInputChange,
  onSigilChange,
  onConfirm,
}: AvatarModalProps) {
  return (
    <AnimatePresence>
      {visible && (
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
                value={avatarInput} onChange={(e) => onAvatarInputChange(e.target.value)}
                placeholder="Hunter name…" autoFocus
                className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-3 text-sm text-white placeholder:text-white/30 focus-visible:ring-1 focus-visible:ring-purple-500/60 focus:border-white/20"
              />
              <div className="mt-3 grid grid-cols-3 gap-2">
                {SIGIL_TYPES.map((s) => (
                  <button key={s} onClick={() => onSigilChange(s)} className={["sl-btn text-center", sigilChoice === s ? "primary" : ""].join(" ")}>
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
                onClick={onConfirm}
                className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-40 neon-button"
                style={{ color: PURPLE }}
              >Confirm Identity</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AvatarModal;
