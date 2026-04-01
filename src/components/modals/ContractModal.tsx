"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ContractModalProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function ContractModal({ visible, onAccept, onDecline }: ContractModalProps) {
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
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.12)_0%,transparent_70%)]" />

          {/* Center panel */}
          <motion.div
            className="relative max-w-md w-full mx-4 p-8 rounded-2xl bg-black/90 border border-[#a855f7]/30 backdrop-blur-md text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
          >
            {/* System label */}
            <p className="text-[#a855f7]/60 text-xs font-mono tracking-widest uppercase mb-4">
              THE SYSTEM
            </p>

            {/* Dramatic title */}
            <h1 className="text-3xl font-black text-white tracking-tight font-mono mb-8">
              ACCEPT YOUR CALLING
            </h1>

            {/* System notification text */}
            <div className="text-left space-y-4 mb-8">
              <p className="text-[#a855f7]/60 text-sm font-mono">// SYSTEM NOTIFICATION</p>
              <p className="text-white/80 font-mono text-sm leading-relaxed">
                You have been identified as a candidate.
              </p>
              <p className="text-white/80 font-mono text-sm leading-relaxed">
                The System has observed your potential.<br />
                Daily challenges. Real consequences. No mercy.
              </p>
              <p className="text-white/80 font-mono text-sm leading-relaxed">
                Will you accept the call?
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
              <button
                onClick={onAccept}
                className="relative inline-flex w-full items-center justify-center px-8 py-3 font-mono font-bold text-white transition-all duration-300 bg-black border-2 border-[#a855f7] rounded-xl hover:shadow-[0_0_40px_#a855f7] hover:bg-[#a855f7]/10"
              >
                YES — I ACCEPT
              </button>
              <button
                onClick={onDecline}
                className="relative inline-flex w-full items-center justify-center px-8 py-3 font-mono text-white/40 transition-all duration-300 bg-transparent border border-white/10 rounded-xl hover:border-white/20 hover:text-white/60"
              >
                DECLINE
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ContractModal;
