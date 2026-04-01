"use client";

import React from "react";
import { motion } from "framer-motion";
import { Skull } from "lucide-react";
import { InfoCard } from "@/components/ui/InfoCard";
import { fadeUp } from "@/lib/game/helpers";
import type { UserProfile, JobPath } from "@/lib/game/types";

const PURPLE  = "#a855f7";
const MAGENTA = "#d946ef";
const RED     = "#ef4444";

interface SystemStatusProps {
  profile: UserProfile | undefined;
  failureDays: number;
  selectedPath: JobPath | undefined;
  pathUnlocked: boolean;
  penaltyActive: boolean;
  decayActive: boolean;
  profileReady: boolean;
  onLogout: () => void;
}

export function SystemStatus({
  profile,
  failureDays,
  selectedPath,
  pathUnlocked,
  penaltyActive,
  decayActive,
  profileReady,
  onLogout,
}: SystemStatusProps) {
  const locked = penaltyActive;

  if (profileReady) {
    return (
      <section id="system">
        <motion.div {...fadeUp(0)} className="mb-6">
          <div className="text-2xl font-black tracking-tight text-white">SYSTEM STATUS</div>
          <div className="mt-1 text-sm text-white/45">Profile diagnostics and runtime state.</div>
        </motion.div>
        <div className="grid gap-3 md:grid-cols-2">
          {([
            { title: "Profile", accent: PURPLE, content: (
              <>
                <div className="text-xs text-white/55">Age</div>
                <div className="text-sm text-white">{profile?.age || "—"}</div>
                <div className="mt-2 text-xs text-white/55">Occupation</div>
                <div className="text-sm text-white">{profile?.occupation || "—"}</div>
                <div className="mt-2 text-xs text-white/55">Category</div>
                <div className="text-sm text-white">{profile?.category || "—"}</div>
              </>
            )},
            { title: "Focus Areas", accent: MAGENTA, content: (
              <ol className="space-y-1 text-sm">
                {profile?.focusAreas?.length
                  ? profile.focusAreas.map((f, i) => (
                      <li key={i} className="text-white/85"><span className="text-white/45">{i + 1}.</span> {f}</li>
                    ))
                  : <li className="text-white/35">—</li>}
              </ol>
            )},
            { title: "Job Path", accent: MAGENTA, content: (
              <>
                <div className="text-sm text-white/85">
                  {selectedPath?.name ?? (pathUnlocked ? "Unlocked — choose now" : "Locked (Level 10)")}
                </div>
                <div className="mt-2 text-xs text-white/45">
                  {selectedPath?.vibe ?? "Paths apply reward multipliers to matching quest tags."}
                </div>
              </>
            )},
            { title: "Corruption State", accent: RED, content: (
              <>
                <div className={["flex items-center gap-2 text-sm", locked ? "text-[var(--color-red)]" : "text-white/75"].join(" ")}>
                  {locked && <Skull size={14} />}
                  {locked ? "ACTIVE (UI LOCKED)" : "Inactive"}
                </div>
                <div className="mt-2 text-xs text-white/45">
                  Failure streak: <span className={failureDays >= 5 ? "text-[var(--color-red)]" : "text-white/65"}>{failureDays}</span> / 5
                </div>
              </>
            )},
          ] as const).map(({ title, accent, content }, i) => (
            <motion.div key={title} {...fadeUp(i + 1)}>
              <InfoCard title={title} accent={accent} glow={!decayActive}>{content}</InfoCard>
            </motion.div>
          ))}
        </div>
        {decayActive && (
          <motion.div {...fadeUp(5)} className="mt-3">
            <InfoCard title="System Decay" accent={RED} glow={false}>
              <div className="text-sm text-white/75">Rusted items: glow disabled. Gold reduced by 20%.</div>
              <div className="mt-2 text-xs text-white/45">Complete the Great Quest in the Dashboard to restore Light.</div>
            </InfoCard>
          </motion.div>
        )}
        <motion.div {...fadeUp(6)} className="mt-4">
          <button
            onClick={onLogout}
            className="w-full py-2 rounded border border-white/10 bg-white/5 text-xs text-white/40 hover:text-white/60 hover:border-white/20 transition-colors tracking-widest uppercase"
          >
            LOGOUT
          </button>
        </motion.div>
      </section>
    );
  }

  // Pre-onboarded branch
  return (
    <section id="system">
      <motion.div {...fadeUp(0)} className="mb-6">
        <div className="text-2xl font-black tracking-tight text-white">SYSTEM STATUS</div>
        <div className="mt-1 text-sm text-white/45">Profile diagnostics and initialization state.</div>
      </motion.div>
      <motion.div {...fadeUp(1)} className="mb-4">
        <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
          <div className="mb-2 text-xs tracking-widest text-white/45">INITIALIZATION IN PROGRESS</div>
          <div className="text-sm text-white/65">
            Complete the chat interview in <span className="text-[var(--color-purple)]">The System</span> panel on the right to unlock quests. The AI will ask for your age, occupation, and 3 focus areas.
          </div>
        </div>
      </motion.div>
      <div className="grid gap-3 md:grid-cols-2">
        {([
          { title: "Profile", accent: PURPLE, content: (
            <>
              <div className="text-xs text-white/55">Age</div>
              <div className="text-sm text-white">{profile?.age || "—"}</div>
              <div className="mt-2 text-xs text-white/55">Occupation</div>
              <div className="text-sm text-white">{profile?.occupation || "—"}</div>
            </>
          )},
          { title: "Focus Areas", accent: MAGENTA, content: (
            <ol className="space-y-1 text-sm">
              {profile?.focusAreas?.length
                ? profile.focusAreas.map((f, i) => (
                    <li key={i} className="text-white/85"><span className="text-white/45">{i + 1}.</span> {f}</li>
                  ))
                : <li className="text-white/35">—</li>}
            </ol>
          )},
        ] as const).map(({ title, accent, content }, i) => (
          <motion.div key={title} {...fadeUp(i + 2)}>
            <InfoCard title={title} accent={accent} glow={false}>{content}</InfoCard>
          </motion.div>
        ))}
      </div>
      <motion.div {...fadeUp(4)} className="mt-4">
        <button
          onClick={onLogout}
          className="w-full py-2 rounded border border-white/10 bg-white/5 text-xs text-white/40 hover:text-white/60 hover:border-white/20 transition-colors tracking-widest uppercase"
        >
          LOGOUT
        </button>
      </motion.div>
    </section>
  );
}

export default SystemStatus;
