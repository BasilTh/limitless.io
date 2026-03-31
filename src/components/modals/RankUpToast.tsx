"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface RankUpToastProps {
  rankNotice: string | null;
  PURPLE: string;
}

export function RankUpToast({ rankNotice, PURPLE }: RankUpToastProps) {
  return (
    <AnimatePresence>
      {rankNotice && (
        <motion.div
          className="fixed bottom-8 left-1/2 z-[70] -translate-x-1/2 rounded-2xl border bg-black/90 px-8 py-5 backdrop-blur-xl overflow-hidden"
          initial={{ y: 24, opacity: 0, scale: 0.95 }}
          animate={{ y: 0,  opacity: 1, scale: 1.00 }}
          exit={{ y: -12, opacity: 0, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          style={{
            borderColor: "rgba(168,85,247,0.40)",
            boxShadow: "0 0 40px rgba(168,85,247,0.55), 0 0 80px rgba(68,94,242,0.20), inset 0 0 0 1px rgba(168,85,247,0.18)",
          }}
        >
          {/* Top shimmer */}
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.80), transparent)" }} />
          <div className="text-[10px] font-bold tracking-[0.28em] text-white/50">— RANK ADVANCEMENT —</div>
          <div className="mt-1.5 text-2xl font-black tracking-tight" style={{ color: PURPLE, textShadow: "0 0 20px rgba(168,85,247,0.70)" }}>
            {rankNotice}-RANK UNLOCKED
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default RankUpToast;
