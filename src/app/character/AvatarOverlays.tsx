"use client";

import React from "react";
import "./avatar.css";

// ── Types ──────────────────────────────────────────────────────────────────────

export interface AvatarOverlayProps {
  equipped: Partial<Record<"Weapon" | "Armor" | "Trinket", string>>;
  rusted: boolean;
  itemPool: Array<{
    id: string;
    slot: "Weapon" | "Armor" | "Trinket";
    rarity: "Common" | "Rare" | "Epic" | "Legendary";
  }>;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function rarityKey(r: string): string {
  return r.toLowerCase(); // "common" | "rare" | "epic" | "legendary"
}

function getHighestRarity(
  equipped: Partial<Record<string, string>>,
  itemPool: Array<{ id: string; rarity: string }>
): string | null {
  const ORDER = ["Legendary", "Epic", "Rare", "Common"];
  const equippedItems = Object.values(equipped)
    .filter(Boolean)
    .map((id) => itemPool.find((i) => i.id === id))
    .filter(Boolean);
  if (!equippedItems.length) return null;
  for (const r of ORDER) {
    if (equippedItems.some((i) => i!.rarity === r)) return r;
  }
  return null;
}

// ── Weapon SVG — simple horizontal blade/dagger shape ─────────────────────────

function WeaponSVG() {
  return (
    <svg
      width="44"
      height="12"
      viewBox="0 0 44 12"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      {/* Blade — long horizontal shape tapering to a point */}
      <polygon
        points="0,4 36,5.5 44,6 36,6.5 0,8"
        fill="rgba(168, 85, 247, 0.18)"
        stroke="rgba(168, 85, 247, 0.85)"
        strokeWidth="1"
      />
      {/* Guard — small crosspiece near handle */}
      <rect
        x="1"
        y="2"
        width="2.5"
        height="8"
        rx="1"
        fill="rgba(168, 85, 247, 0.60)"
        stroke="rgba(168, 85, 247, 0.85)"
        strokeWidth="0.8"
      />
    </svg>
  );
}

// ── Armor SVG — rounded breastplate / shield shape ───────────────────────────

function ArmorSVG() {
  return (
    <svg
      width="52"
      height="64"
      viewBox="0 0 52 64"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      {/* Outer breastplate shell */}
      <path
        d="M4,8 Q4,2 26,2 Q48,2 48,8 L48,44 Q48,62 26,62 Q4,62 4,44 Z"
        fill="rgba(68, 94, 242, 0.14)"
        stroke="rgba(68, 94, 242, 0.70)"
        strokeWidth="1.5"
      />
      {/* Center ridge — vertical line */}
      <line
        x1="26"
        y1="6"
        x2="26"
        y2="56"
        stroke="rgba(68, 94, 242, 0.50)"
        strokeWidth="1"
      />
      {/* Shoulder guards — two small arcs */}
      <path
        d="M4,8 Q4,2 14,4"
        fill="none"
        stroke="rgba(68, 94, 242, 0.55)"
        strokeWidth="1.5"
      />
      <path
        d="M48,8 Q48,2 38,4"
        fill="none"
        stroke="rgba(68, 94, 242, 0.55)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

// ── AvatarOverlays component ──────────────────────────────────────────────────

export function AvatarOverlays({ equipped, rusted, itemPool }: AvatarOverlayProps) {
  const top = getHighestRarity(equipped, itemPool);

  return (
    <>
      {/* ── Weapon overlay (AVATAR-02) ── */}
      {equipped.Weapon && (
        <div className="avatar-overlay avatar-overlay-weapon">
          <WeaponSVG />
        </div>
      )}

      {/* ── Armor overlay (AVATAR-03) ── */}
      {equipped.Armor && (
        <div className="avatar-overlay avatar-overlay-armor">
          <ArmorSVG />
        </div>
      )}

      {/* ── Rarity aura ring (AVATAR-04 + AVATAR-05) ── */}
      {top !== null && (
        <div
          className={
            rusted
              ? "avatar-aura"
              : `avatar-aura avatar-aura-${rarityKey(top)}`
          }
        />
      )}
    </>
  );
}

export default AvatarOverlays;
