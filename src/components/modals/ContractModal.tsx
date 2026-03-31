"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ContractModalProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function ContractModal({ visible, onAccept, onDecline }: ContractModalProps) {
  if (!visible) return null;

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
              <div className="sl-badge"><span className="text-white/80">!</span></div>
              <div className="sl-title">NOTIFICATION</div>
            </div>
            <div className="sl-body">
              You have acquired the qualifications to become a <em>Player</em>.
              <br />This system is unforgiving. You will level yourself daily.
              <br />Will you accept?
            </div>
            <div className="sl-actions">
              <button className="sl-btn primary" onClick={onAccept}>YES</button>
              <button className="sl-btn" onClick={onDecline}>NO</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ContractModal;
