"use client";

import React from "react";
import "./avatar.css";

// ── Types ──────────────────────────────────────────────────────────────────────

export type AvatarEquipped = Partial<Record<"Weapon" | "Armor" | "Trinket", string>>;

export interface AvatarProps {
  equipped: AvatarEquipped;
  rusted: boolean;
  appearance?: {
    base: string;
    face: string;
    outfit: string;
  };
}

// ── Slot anchor component ──────────────────────────────────────────────────────

interface AvatarSlotAnchorProps {
  slot: "Weapon" | "Armor" | "Trinket";
}

export function AvatarSlotAnchor({ slot }: AvatarSlotAnchorProps) {
  return (
    <div
      className="avatar-slot-anchor"
      data-slot={slot}
      aria-hidden="true"
    />
  );
}

// ── Avatar component ───────────────────────────────────────────────────────────

export function Avatar({ equipped: _equipped, rusted, appearance }: AvatarProps) {
  const base = appearance?.base ?? "default";
  const face = appearance?.face ?? "default";
  const outfit = appearance?.outfit ?? "default";

  // ── Base variant: torso and limb dimensions ──────────────────────────────────
  // Torso: default x=55 width=70; slim x=61 width=58; heavy x=48 width=84
  const torsoX = base === "slim" ? 61 : base === "heavy" ? 48 : 55;
  const torsoWidth = base === "slim" ? 58 : base === "heavy" ? 84 : 70;
  const limbWidth = base === "slim" ? 17 : base === "heavy" ? 28 : 22;

  // ── Face variant: head radius ────────────────────────────────────────────────
  const headR = face === "round" ? 26 : 22;

  // ── Outfit variant: torso fill/stroke overrides ──────────────────────────────
  const torsoFill =
    outfit === "armor"
      ? "rgba(168,85,247,0.28)"
      : "rgba(168, 85, 247, 0.18)";
  const torsoStroke =
    outfit === "robe"
      ? "rgba(68,94,242,0.6)"
      : "rgba(168, 85, 247, 0.45)";

  return (
    <div className={rusted ? "avatar-rusted" : "avatar-base"}>
      {/* SVG silhouette — 180×300 viewBox, stylized humanoid */}
      <svg
        viewBox="0 0 180 300"
        width="180"
        height="300"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Character avatar silhouette"
        style={{ display: "block" }}
      >
        {/* ── Head ── */}
        <circle
          cx="90"
          cy="38"
          r={headR}
          fill="rgba(168, 85, 247, 0.22)"
          stroke="rgba(168, 85, 247, 0.50)"
          strokeWidth="1.5"
        />

        {/* ── Face: angular eye lines (angular variant only) ── */}
        {face === "angular" && (
          <>
            <line x1="80" y1="36" x2="87" y2="36" stroke="rgba(168,85,247,0.8)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="93" y1="36" x2="100" y2="36" stroke="rgba(168,85,247,0.8)" strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}

        {/* ── Neck ── */}
        <rect
          x="84"
          y="59"
          width="12"
          height="14"
          rx="3"
          fill="rgba(168, 85, 247, 0.18)"
          stroke="rgba(168, 85, 247, 0.45)"
          strokeWidth="1.5"
        />

        {/* ── Torso (Armor zone) ── */}
        <rect
          x={torsoX}
          y="72"
          width={torsoWidth}
          height="80"
          rx="10"
          fill={torsoFill}
          stroke={torsoStroke}
          strokeWidth="1.5"
        />

        {/* ── Outfit: armor shoulder pads ── */}
        {outfit === "armor" && (
          <>
            <rect x="42" y="68" width="24" height="12" rx="4" fill="rgba(168,85,247,0.30)" stroke="rgba(168,85,247,0.60)" strokeWidth="1" />
            <rect x="114" y="68" width="24" height="12" rx="4" fill="rgba(168,85,247,0.30)" stroke="rgba(168,85,247,0.60)" strokeWidth="1" />
          </>
        )}

        {/* ── Left arm ── */}
        <rect
          x="30"
          y="74"
          width={limbWidth}
          height="66"
          rx="8"
          transform="rotate(-5 41 107)"
          fill="rgba(168, 85, 247, 0.16)"
          stroke="rgba(168, 85, 247, 0.40)"
          strokeWidth="1.5"
        />

        {/* ── Right arm (Weapon side) ── */}
        <rect
          x="128"
          y="74"
          width={limbWidth}
          height="66"
          rx="8"
          transform="rotate(5 139 107)"
          fill="rgba(168, 85, 247, 0.16)"
          stroke="rgba(168, 85, 247, 0.40)"
          strokeWidth="1.5"
        />

        {/* ── Left leg ── */}
        <rect
          x="62"
          y="150"
          width="26"
          height="90"
          rx="8"
          fill="rgba(168, 85, 247, 0.16)"
          stroke="rgba(168, 85, 247, 0.40)"
          strokeWidth="1.5"
        />

        {/* ── Right leg ── */}
        <rect
          x="92"
          y="150"
          width="26"
          height="90"
          rx="8"
          fill="rgba(168, 85, 247, 0.16)"
          stroke="rgba(168, 85, 247, 0.40)"
          strokeWidth="1.5"
        />

        {/* ── Outfit: robe skirt ── */}
        {outfit === "robe" && (
          <rect
            x="58"
            y="148"
            width="64"
            height="50"
            rx="20"
            fill="rgba(68,94,242,0.10)"
            stroke="rgba(68,94,242,0.35)"
            strokeWidth="1.5"
          />
        )}
      </svg>

      {/* ── Slot anchor points (positioned absolutely over the SVG) ── */}

      {/* Trinket: above head, centered — halo/ring zone */}
      <AvatarSlotAnchor slot="Trinket" />

      {/* Armor: center of torso */}
      <AvatarSlotAnchor slot="Armor" />

      {/* Weapon: right side at arm level */}
      <AvatarSlotAnchor slot="Weapon" />
    </div>
  );
}

export default Avatar;
