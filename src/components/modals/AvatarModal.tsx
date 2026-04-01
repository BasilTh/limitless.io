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
  onAvatarInputChange: (v: string) => void;
  onSigilChange: (s: AvatarSigil) => void;
  onConfirm: () => void;
}

const SIGIL_DETAILS: Record<AvatarSigil, { icon: React.ReactNode; label: string; sub: string }> = {
  blade: {
    icon: <Sword size={24} />,
    label: "BLADE",
    sub: "Precision & Edge",
  },
  wolf: {
    icon: <Zap size={24} />,
    label: "WOLF",
    sub: "Speed & Instinct",
  },
  crown: {
    icon: <Crown size={24} />,
    label: "CROWN",
    sub: "Wisdom & Power",
  },
};

export function AvatarModal({
  visible,
  avatarInput,
  sigilChoice,
  onAvatarInputChange,
  onSigilChange,
  onConfirm,
}: AvatarModalProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Radial purple glow background */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.1)_0%,transparent_70%)]" />

          {/* Center panel */}
          <motion.div
            className="relative max-w-lg w-full mx-4 p-8 rounded-2xl bg-black/90 border border-[#a855f7]/20 backdrop-blur-md"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
          >
            {/* Header */}
            <p className="text-[#a855f7]/60 text-xs font-mono tracking-widest uppercase mb-1">
              // IDENTITY PROTOCOL
            </p>
            <h1 className="text-2xl font-black text-white tracking-tight mb-6">
              CHOOSE YOUR IDENTITY
            </h1>

            {/* Hunter name input */}
            <div className="relative flex items-center w-full p-1 rounded-full bg-[#0a0a0a] border border-white/10 focus-within:border-[#a855f7] focus-within:shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all duration-300 mt-6 mb-6">
              <input
                value={avatarInput}
                onChange={(e) => onAvatarInputChange(e.target.value)}
                placeholder="Enter your hunter designation..."
                autoFocus
                className="w-full px-5 py-3 text-sm text-gray-200 bg-transparent outline-none placeholder-gray-600 font-mono"
              />
            </div>

            {/* Sigil selection — 3 card grid */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {(SIGIL_TYPES as unknown as AvatarSigil[]).map((s) => {
                const detail = SIGIL_DETAILS[s];
                const selected = sigilChoice === s;
                return (
                  <button
                    key={s}
                    onClick={() => onSigilChange(s)}
                    className={[
                      "relative p-4 rounded-xl border cursor-pointer transition-all duration-200 text-center",
                      selected
                        ? "border-[#a855f7] bg-[#a855f7]/10 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                        : "border-white/10 bg-white/5 hover:border-[#a855f7]/50",
                    ].join(" ")}
                  >
                    <div className={["flex justify-center mb-2", selected ? "text-[#a855f7]" : "text-white/40"].join(" ")}>
                      {detail.icon}
                    </div>
                    <div className={["text-sm font-mono font-bold tracking-wide", selected ? "text-[#a855f7]" : "text-white/60"].join(" ")}>
                      {detail.label}
                    </div>
                    <div className="text-xs text-white/35 font-mono mt-0.5">
                      {detail.sub}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Confirm button */}
            <button
              disabled={!avatarInput.trim()}
              onClick={onConfirm}
              className="mt-2 relative inline-flex w-full items-center justify-center px-8 py-3 font-mono font-bold text-white transition-all duration-300 bg-black border-2 border-[#a855f7] rounded-xl hover:shadow-[0_0_40px_#a855f7] hover:bg-[#a855f7]/10 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              CONFIRM IDENTITY
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AvatarModal;
