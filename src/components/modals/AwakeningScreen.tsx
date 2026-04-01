"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar } from "@/app/character/Avatar";

// ── Types ──────────────────────────────────────────────────────────────────────

export interface AwakeningScreenProps {
  visible: boolean;
  onComplete: (appearance: { base: string; face: string; outfit: string }) => void;
}

// ── Option helpers ─────────────────────────────────────────────────────────────

const BASE_OPTIONS = ["Balanced", "Agile", "Powerful"] as const;
const FACE_OPTIONS = ["Sharp", "Neutral", "Fierce"] as const;
const OUTFIT_OPTIONS = ["Hunter's Cloth", "Shadow Armor", "Arcane Robe"] as const;

function OptionButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "px-4 py-2 rounded-lg text-sm font-mono border transition-all duration-200",
        selected
          ? "border-[#a855f7] text-[#a855f7] bg-[#a855f7]/10"
          : "border-white/10 text-white/50 hover:border-white/30",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export function AwakeningScreen({ visible, onComplete }: AwakeningScreenProps) {
  const [selectedBase, setSelectedBase] = useState("Balanced");
  const [selectedFace, setSelectedFace] = useState("Sharp");
  const [selectedOutfit, setSelectedOutfit] = useState("Hunter's Cloth");

  function handleComplete() {
    onComplete({ base: selectedBase, face: selectedFace, outfit: selectedOutfit });
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 overflow-y-auto bg-black flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Radial purple glow */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.1)_0%,transparent_70%)]" />

          {/* Center panel */}
          <motion.div
            className="relative max-w-xl w-full mx-4 p-8 rounded-2xl bg-black/90 border border-[#a855f7]/20 backdrop-blur-md"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
          >
            {/* Header */}
            <p className="text-[#a855f7]/60 text-xs font-mono tracking-widest uppercase">
              // THE AWAKENING
            </p>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              DEFINE YOUR FORM
            </h1>
            <p className="text-sm text-white/45 mt-1 font-mono">
              Choose your starting appearance. This can be changed later.
            </p>

            {/* Avatar preview */}
            <div className="my-6">
              <p className="text-[#a855f7]/60 text-xs font-mono tracking-widest uppercase mb-3 text-center">
                // PREVIEW
              </p>
              <div className="flex justify-center">
                <div className="relative opacity-90">
                  <Avatar equipped={{}} rusted={false} />
                </div>
              </div>
            </div>

            {/* BASE FORM */}
            <div className="mb-5">
              <p className="text-[#a855f7]/60 text-xs font-mono tracking-widest uppercase mb-2">
                BASE FORM
              </p>
              <div className="flex flex-wrap gap-2">
                {BASE_OPTIONS.map((opt) => (
                  <OptionButton
                    key={opt}
                    label={opt}
                    selected={selectedBase === opt}
                    onClick={() => setSelectedBase(opt)}
                  />
                ))}
              </div>
            </div>

            {/* FACE TYPE */}
            <div className="mb-5">
              <p className="text-[#a855f7]/60 text-xs font-mono tracking-widest uppercase mb-2">
                FACE TYPE
              </p>
              <div className="flex flex-wrap gap-2">
                {FACE_OPTIONS.map((opt) => (
                  <OptionButton
                    key={opt}
                    label={opt}
                    selected={selectedFace === opt}
                    onClick={() => setSelectedFace(opt)}
                  />
                ))}
              </div>
            </div>

            {/* OUTFIT */}
            <div className="mb-6">
              <p className="text-[#a855f7]/60 text-xs font-mono tracking-widest uppercase mb-2">
                OUTFIT
              </p>
              <div className="flex flex-wrap gap-2">
                {OUTFIT_OPTIONS.map((opt) => (
                  <OptionButton
                    key={opt}
                    label={opt}
                    selected={selectedOutfit === opt}
                    onClick={() => setSelectedOutfit(opt)}
                  />
                ))}
              </div>
            </div>

            {/* Complete button */}
            <button
              onClick={handleComplete}
              className="mt-2 relative inline-flex w-full items-center justify-center px-8 py-3 font-mono font-bold text-white transition-all duration-300 bg-black border-2 border-[#a855f7] rounded-xl hover:shadow-[0_0_40px_#a855f7] hover:bg-[#a855f7]/10"
            >
              AWAKEN — ENTER THE SYSTEM
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AwakeningScreen;
