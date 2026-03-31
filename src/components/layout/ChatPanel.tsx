"use client";

import React from "react";
import { Terminal } from "lucide-react";

interface ChatPanelProps {
  chatLog: Array<{ id: string; from: "system" | "user"; text: string }>;
  chatInput: string;
  aiThinking: number;
  locked: boolean;
  profileReady: boolean;
  lastSystemMsgId: string | null;
  chatEndRef: React.RefObject<HTMLDivElement | null>;
  onChatInputChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  PURPLE: string;
}

export function ChatPanel({
  chatLog,
  chatInput,
  aiThinking,
  locked,
  profileReady,
  lastSystemMsgId,
  chatEndRef,
  onChatInputChange,
  onSubmit,
  PURPLE,
}: ChatPanelProps) {
  return (
    <aside className="hud-right">
      <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid rgba(242,242,242,0.08)" }}>
        <Terminal size={13} color={PURPLE} />
        <span className="text-[11px] font-bold tracking-[0.2em]" style={{ color: PURPLE }}>THE SYSTEM</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex flex-col gap-2">
          {chatLog.map((m) => (
            <div key={m.id}
              className={["max-w-[94%] rounded-xl border px-3 py-2 text-xs leading-relaxed",
                m.from === "system" ? "self-start border-white/10 bg-white/5" : "self-end border-white/10 bg-black/60",
              ].join(" ")}
            >
              <span className={m.from === "system" ? "text-white/55" : "text-white/40"}>
                {m.from === "system" ? "SYS" : "YOU"}:
              </span>{" "}
              <span className={m.from === "system" && m.id === lastSystemMsgId ? "system-typed" : ""}>{m.text}</span>
            </div>
          ))}
          {aiThinking > 0 && (
            <div className="max-w-[94%] self-start rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs leading-relaxed">
              <span className="text-white/55">SYS:</span>{" "}
              <span className="system-typed">SYSTEM PROCESSING...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>
      <div style={{ borderTop: "1px solid rgba(242,242,242,0.08)" }} className="p-3">
        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            value={chatInput} onChange={(e) => onChatInputChange(e.target.value)}
            disabled={locked}
            placeholder={profileReady ? "quests / shop / character…" : "Reply…"}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white placeholder:text-white/30 focus-visible:ring-1 focus-visible:ring-purple-500/60 focus:border-white/20"
          />
          <button type="submit" disabled={locked}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold hover:bg-white/10 disabled:opacity-40 neon-button"
            style={{ color: PURPLE }}
          >→</button>
        </form>
      </div>
    </aside>
  );
}

export default ChatPanel;
