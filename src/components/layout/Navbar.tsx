"use client";

import React from "react";
import { motion } from "framer-motion";
import { Zap, Coins, Bell, Settings } from "lucide-react";
import { calcRank } from "@/lib/game/helpers";

interface NavbarProps {
  xp: number;
  gold: number;
  level: number;
  avatarName: string | undefined;
  PURPLE: string;
  MAGENTA: string;
}

export function Navbar({ xp, gold, level, avatarName, PURPLE, MAGENTA }: NavbarProps) {
  return (
    <nav className="hud-navbar">
      <div className="flex items-center gap-1.5 mr-auto">
        <span className="text-sm font-black tracking-widest" style={{ color: PURPLE }}>LIMITLESS</span>
        <span className="hidden text-[10px] text-white/25 tracking-widest sm:block">.IO</span>
      </div>
      <div className="hidden items-center gap-2 md:flex mr-3">
        <Zap size={11} color={PURPLE} />
        <div className="h-1 w-28 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${PURPLE}, ${MAGENTA})`, boxShadow: "0 0 6px rgba(168,85,247,0.7)" }}
            animate={{ width: `${((xp % 250) / 250) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
        <span className="text-xs text-white/50">{xp} XP</span>
      </div>
      <div className="hidden items-center gap-3 text-xs md:flex mr-3">
        <span className="rounded-md border px-2 py-0.5 font-bold" style={{ color: PURPLE, borderColor: "rgba(168,85,247,0.4)", background: "rgba(168,85,247,0.1)" }}>
          {calcRank(level)}-RANK
        </span>
        <span className="text-white/55">LVL <span className="font-semibold text-white">{level}</span></span>
        <span className="flex items-center gap-1 text-white/55">
          <Coins size={10} color="#f59e0b" />
          <span className="font-semibold text-white">{gold}</span>
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button aria-label="Notifications" className="grid h-8 w-8 place-items-center rounded-lg border border-white/8 transition-colors hover:bg-white/5 hover:border-white/14">
          <Bell size={14} color="rgba(255,255,255,0.4)" />
        </button>
        <button aria-label="Settings" className="grid h-8 w-8 place-items-center rounded-lg border border-white/8 transition-colors hover:bg-white/5 hover:border-white/14">
          <Settings size={14} color="rgba(255,255,255,0.4)" />
        </button>
        {avatarName && (
          <div className="grid h-8 w-8 place-items-center rounded-lg border text-xs font-bold"
            style={{ borderColor: "rgba(168,85,247,0.3)", background: "rgba(168,85,247,0.12)", color: PURPLE }}>
            {avatarName.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
