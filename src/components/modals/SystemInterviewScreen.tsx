"use client";

import React from "react";
import { Terminal, Send } from "lucide-react";

interface SystemInterviewScreenProps {
  visible: boolean;
  chatLog: Array<{ id: string; from: "system" | "user"; text: string }>;
  chatInput: string;
  aiThinking: number;
  lastSystemMsgId: string | null;
  chatEndRef: React.RefObject<HTMLDivElement | null>;
  onChatInputChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SystemInterviewScreen({
  visible,
  chatLog,
  chatInput,
  aiThinking,
  lastSystemMsgId,
  chatEndRef,
  onChatInputChange,
  onSubmit,
}: SystemInterviewScreenProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black">
      {/* Radial purple glow background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.08)_0%,transparent_70%)] pointer-events-none" />

      {/* Scanline strip */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#a855f7] to-transparent animate-pulse" />

      {/* Header */}
      <div className="relative flex flex-col items-center mb-8 text-center">
        <div className="flex items-center gap-2 mb-3">
          <Terminal size={13} className="text-[#a855f7]" />
          <p className="text-[#a855f7]/60 text-xs font-mono tracking-widest uppercase">
            // SYSTEM INTERVIEW
          </p>
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight font-mono mb-2">
          THE SYSTEM REQUIRES DATA
        </h1>
        <p className="text-white/40 text-sm font-mono tracking-wide">
          Answer truthfully. The System is watching.
        </p>
      </div>

      {/* Chat area */}
      <div className="relative w-full max-w-lg flex flex-col flex-1 min-h-0 max-h-[50vh] overflow-y-auto px-4 mb-6">
        <div className="flex flex-col gap-2">
          {chatLog.map((m) => (
            <div
              key={m.id}
              className={[
                "max-w-[94%] rounded-xl border px-3 py-2 text-xs leading-relaxed",
                m.from === "system"
                  ? "self-start border-white/10 bg-white/5"
                  : "self-end border-white/10 bg-black/60",
              ].join(" ")}
            >
              <span className={m.from === "system" ? "text-white/55" : "text-white/40"}>
                {m.from === "system" ? "SYS" : "YOU"}:
              </span>{" "}
              <span
                className={[
                  m.from === "system" && m.id === lastSystemMsgId ? "system-typed" : "",
                  "font-mono",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {m.text}
              </span>
            </div>
          ))}
          {aiThinking > 0 && (
            <div className="max-w-[94%] self-start rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs leading-relaxed">
              <span className="text-white/55">SYS:</span>{" "}
              <span className="system-typed font-mono">SYSTEM PROCESSING...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="relative w-full max-w-md px-4">
        <form
          onSubmit={onSubmit}
          className="relative flex items-center w-full p-1 rounded-full bg-[#111111] border border-white/10 focus-within:border-[#a855f7] focus-within:shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all duration-300"
        >
          <input
            value={chatInput}
            onChange={(e) => onChatInputChange(e.target.value)}
            placeholder="Speak to the System…"
            className="w-full px-5 py-3 text-sm text-gray-200 bg-transparent outline-none placeholder-gray-600 font-mono focus-visible:ring-0"
          />
          <button
            type="submit"
            className="flex items-center justify-center w-10 h-10 ml-2 rounded-full bg-[#1a1a1a] text-[#a855f7] hover:bg-[#a855f7] hover:text-white transition-colors duration-200 flex-shrink-0"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default SystemInterviewScreen;
