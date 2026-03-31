"use client";

import React from "react";
import { NAV_ITEMS } from "@/lib/game/constants";
import type { SectionId } from "@/lib/game/types";

interface SidebarProps {
  activeSection: SectionId;
  profileReady: boolean;
  locked: boolean;
  onNavigate: (id: string) => void;
  PURPLE: string;
}

export function Sidebar({ activeSection, profileReady, locked, onNavigate, PURPLE }: SidebarProps) {
  return (
    <aside className="hud-sidebar">
      {NAV_ITEMS.map(({ id, Icon, label }) => {
        const isDisabled = id !== "system" && (!profileReady || locked);
        return (
          <button
            key={id}
            onClick={() => !isDisabled && onNavigate(id)}
            title={label}
            aria-label={label}
            disabled={isDisabled}
            className={["hud-sidebar-btn", activeSection === id ? "active" : "", isDisabled ? "opacity-35" : ""].join(" ")}
          >
            <Icon size={18} color={activeSection === id ? PURPLE : "rgba(255,255,255,0.4)"} />
          </button>
        );
      })}
    </aside>
  );
}

export default Sidebar;
