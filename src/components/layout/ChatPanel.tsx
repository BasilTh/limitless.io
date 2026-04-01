"use client";

import React from "react";
import { Terminal, Send } from "lucide-react";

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
}: ChatPanelProps) {
  return (
    <aside className="hud-right">
      <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid rgba(242,242,242,0.08)" }}>
        <Terminal size={13} className="text-[var(--color-purple)]" />
        <span className="text-[11px] font-bold tracking-[0.2em] text-[var(--color-purple)]">THE SYSTEM</span>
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
              <span className={[m.from === "system" && m.id === lastSystemMsgId ? "system-typed" : "", m.from === "system" ? "font-mono" : ""].filter(Boolean).join(" ")}>{m.text}</span>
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
        <form onSubmit={onSubmit} className="flex items-center relative w-full p-1 rounded-full bg-[#0a0a0a] border border-white/10 focus-within:border-[#a855f7] focus-within:shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all duration-300">
          <input
            value={chatInput} onChange={(e) => onChatInputChange(e.target.value)}
            disabled={locked}
            placeholder={profileReady ? "Speak to the System…" : "Speak to the System…"}
            className="w-full px-5 py-3 text-sm text-gray-200 bg-transparent outline-none placeholder-gray-600 font-mono focus-visible:ring-0"
          />
          <button type="submit" disabled={locked}
            className="flex items-center justify-center w-10 h-10 ml-2 rounded-full bg-[#1a1a1a] text-[#a855f7] hover:bg-[#a855f7] hover:text-white transition-colors duration-200 flex-shrink-0 disabled:opacity-40"
          ><Send size={16} /></button>
        </form>
      </div>
    </aside>
  );
}

export default ChatPanel;
