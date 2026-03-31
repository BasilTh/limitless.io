"use client";

import { useRef, useState } from "react";
import type { Quest, SaveState, JobPath } from "./types";

type ChatMessage = { id: string; from: "system" | "user"; text: string };

interface UseAIOptions {
  chatLog: ChatMessage[];
  save: SaveState;
  introStage: string;
  systemSay: (text: string) => void;
  setQuestFlavors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setWardenMsg: React.Dispatch<React.SetStateAction<string>>;
  setCatalystIntro: React.Dispatch<React.SetStateAction<string>>;
}

export function useAI({
  chatLog,
  save,
  introStage,
  systemSay,
  setQuestFlavors,
  setWardenMsg,
  setCatalystIntro,
}: UseAIOptions) {
  const [aiThinking, setAiThinking] = useState(0);
  const catalystCalledRef = useRef(false);

  const startThinking = () => setAiThinking((n) => n + 1);
  const stopThinking  = () => setAiThinking((n) => Math.max(0, n - 1));

  async function callAgent(userText: string, mode = introStage === "done" ? "system" : "architect") {
    startThinking();
    try {
      const messages = chatLog.map((m) => ({
        role: m.from === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      }));
      messages.push({ role: "user" as const, content: userText });
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, mode, context: { stage: introStage, profile: save.profile ?? null, level: save.level } }),
      });
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) { systemSay(String((await res.json()).text)); return; }
      const text = await res.text();
      if (text.trim()) systemSay(text.trim());
    } catch {
      systemSay("SYSTEM ERROR: Connection failed. Try again.");
    } finally {
      stopThinking();
    }
  }

  async function callQuestmaster(quests: Quest[]) {
    if (!quests.length) return;
    startThinking();
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "questmaster",
          quests: quests.map((q) => ({ title: q.title, xp: q.xp, gold: q.gold, tag: q.tag, tier: q.tier })),
          context: { profile: save.profile, streak: { failureDays: save.failureDays } },
        }),
      });
      if (!res.ok) return;
      const { flavored } = (await res.json()) as { flavored?: string[] };
      if (!Array.isArray(flavored)) return;
      const map: Record<string, string> = {};
      quests.forEach((q, i) => { if (flavored[i]) map[q.id] = flavored[i]; });
      setQuestFlavors(map);
    } catch { /* offline */ }
    finally { stopThinking(); }
  }

  async function callWarden() {
    startThinking();
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "warden",
          messages: [{ role: "user", content: "Issue the penalty notice to the Player who failed their daily quests." }],
          context: { failureDays: save.failureDays, penaltyActive: true, profile: save.profile },
        }),
      });
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) { const d = await res.json() as { text?: string }; setWardenMsg(d.text ?? ""); return; }
      const text = await res.text();
      if (text.trim()) setWardenMsg(text.trim());
    } catch { /* offline */ }
    finally { stopThinking(); }
  }

  async function callCatalyst(currentPaths: JobPath[]) {
    if (catalystCalledRef.current) return;
    catalystCalledRef.current = true;
    startThinking();
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "catalyst",
          messages: [{ role: "user", content: "Reveal the three destiny paths." }],
          context: {
            profile: save.profile,
            level: save.level,
            paths: currentPaths.map((p) => ({ name: p.name, vibe: p.vibe })),
            behaviorData: { failureDays: save.failureDays },
          },
        }),
      });
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) { const d = await res.json() as { text?: string }; setCatalystIntro(d.text ?? ""); return; }
      const text = await res.text();
      if (text.trim()) setCatalystIntro(text.trim());
    } catch { /* offline */ }
    finally { stopThinking(); }
  }

  return { aiThinking, callAgent, callQuestmaster, callWarden, callCatalyst };
}
