"use client";

import React from "react";
import "./avatar.css";

// ── Types ──────────────────────────────────────────────────────────────────────

export type AvatarEquipped = Partial<Record<"Weapon" | "Armor" | "Trinket", string>>;

export interface AvatarProps {
  equipped: AvatarEquipped;
  rusted: boolean;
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

export function Avatar({ equipped: _equipped, rusted }: AvatarProps) {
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
          r="22"
          fill="rgba(168, 85, 247, 0.22)"
          stroke="rgba(168, 85, 247, 0.50)"
          strokeWidth="1.5"
        />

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
          x="55"
          y="72"
          width="70"
          height="80"
          rx="10"
          fill="rgba(168, 85, 247, 0.18)"
          stroke="rgba(168, 85, 247, 0.45)"
          strokeWidth="1.5"
        />

        {/* ── Left arm ── */}
        <rect
          x="30"
          y="74"
          width="22"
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
          width="22"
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
