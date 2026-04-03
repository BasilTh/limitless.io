"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AvatarSigil, JobPath, SaveState, SectionId } from "@/lib/game/types";
import { STORAGE_KEY, INTRO_KEY, VERSION, ITEM_POOL } from "@/lib/game/constants";
import {
  baseState, calcLevelFromXp, calcRank, categorizeOccupation, dayKeyLocal,
  ensureProfile, generateDailyQuests, makeGreatQuest, makePenaltyQuest, uid, buildPathsFor,
} from "@/lib/game/helpers";
import { useAI } from "@/lib/game/useAI";
import { dbLoad, dbSave } from "@/lib/game/persistence";
import { ContractModal }      from "@/components/modals/ContractModal";
import { AvatarModal }        from "@/components/modals/AvatarModal";
import { JobSelectionModal }  from "@/components/modals/JobSelectionModal";
import { CorruptionLockdown } from "@/components/modals/CorruptionLockdown";
import { RankUpToast }        from "@/components/modals/RankUpToast";
import { InitCinematic }      from "@/components/modals/InitCinematic";
import { AwakeningScreen }    from "@/components/modals/AwakeningScreen";
import { SystemInterviewScreen } from "@/components/modals/SystemInterviewScreen";
import { Navbar }             from "@/components/layout/Navbar";
import { Sidebar }            from "@/components/layout/Sidebar";
import { ChatPanel }          from "@/components/layout/ChatPanel";
import { QuestDashboard }     from "@/components/quests/QuestDashboard";
import { Armory }             from "@/components/shop/Armory";
import { CharacterScreen }    from "@/components/character/CharacterScreen";
import { SystemStatus }       from "@/components/system/SystemStatus";

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Page() {
  const [mounted, setMounted] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("system");
  const [save, setSave] = useState<SaveState>(() => baseState());
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<Array<{ id: string; from: "system" | "user"; text: string }>>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const [avatarInput, setAvatarInput] = useState("");
  const [sigilChoice, setSigilChoice] = useState<AvatarSigil>("blade");
  const [lastCompletedId, setLastCompletedId] = useState<string | null>(null);
  const [rankNotice, setRankNotice] = useState<string | null>(null);
  const [showInitScreen, setShowInitScreen] = useState(false);
  const [selectedArchetype, setSelectedArchetype] = useState<"power" | "wealth" | "ascension" | null>(null);
  const [questFlavors, setQuestFlavors] = useState<Record<string, string>>({});
  const [wardenMsg, setWardenMsg] = useState("");
  const [catalystIntro, setCatalystIntro] = useState("");

  const prevRankRef = useRef<string | null>(null);
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const questFlavorKeyRef = useRef("");
  const prevPenaltyRef = useRef(false);
  const todayKey = useMemo(() => dayKeyLocal(), []);
  const paths = useMemo(() => (save.profile ? buildPathsFor(save.profile.category) : []), [save.profile]);

  const profileReady = !!save.profile && !!save.profile.age && !!save.profile.occupation && save.profile.focusAreas.length === 3;
  const introStage = !save.profile ? "challenge" : save.profile.accepted !== true ? "declined" : !save.profile.avatarName ? "avatar" : !profileReady ? "interview" : !save.profile.awakeningDone ? "awakening" : "done";

  const systemSay = (text: string) => setChatLog((p) => [...p, { id: uid("sys"), from: "system" as const, text }]);

  const { aiThinking, callAgent, callQuestmaster, callWarden, callCatalyst } = useAI({
    chatLog, save, introStage, systemSay, setQuestFlavors, setWardenMsg, setCatalystIntro,
  });

  const lastSystemMsgId = useMemo(() => {
    for (let i = chatLog.length - 1; i >= 0; i--) {
      if (chatLog[i].from === "system") return chatLog[i].id;
    }
    return null;
  }, [chatLog]);

  // ── Mount / load ──────────────────────────────────────────────────────────
  useEffect(() => {
    setMounted(true);
    async function loadState() {
      let initial: Partial<SaveState> | null = null;
      try { initial = await dbLoad(); } catch { /* fall through */ }
      if (!initial) { try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) initial = JSON.parse(raw); } catch {} }
      if (!initial) {
        const s = baseState(); setSave(s);
        setChatLog([{ id: uid("sys"), from: "system", text: "SYSTEM: Awaiting contract acceptance…" }]);
        if (!localStorage.getItem(INTRO_KEY)) setShowInitScreen(true);
        return;
      }
      const merged: SaveState = { ...baseState(), ...initial, v: VERSION };
      if (merged.lastDayKey !== todayKey) {
        const missed = (merged.dailyQuests ?? []).some((q) => !q.completed);
        const nextFail = missed ? (merged.failureDays ?? 0) + 1 : (merged.failureDays ?? 0);
        if (merged.profile) merged.dailyQuests = generateDailyQuests(merged.profile);
        merged.lastDayKey = todayKey;
        if (missed) { merged.penaltyActive = true; merged.failureDays = nextFail; merged.penaltyQuest = makePenaltyQuest(nextFail); }
        else         { merged.penaltyActive = false; merged.penaltyQuest = undefined; merged.failureDays = nextFail; }
        if (merged.failureDays >= 5) {
          if (!merged.decayActive) merged.gold = Math.floor(merged.gold * 0.8);
          merged.decayActive = true; merged.rusted = true; merged.greatQuest = merged.greatQuest ?? makeGreatQuest();
        }
      }
      merged.level = calcLevelFromXp(merged.xp);
      if (merged.level >= 10) merged.pathUnlocked = true;
      setSave(merged);
      setActiveSection(merged.profile ? "quests" : "system");
      if (merged.profile?.accepted && merged.profile.avatarName) {
        setChatLog([{ id: uid("sys"), from: "system", text: `SYSTEM ONLINE. Welcome back, ${merged.profile.avatarName}.` }, { id: uid("sys"), from: "system", text: "Daily Quests synchronized." }]);
      } else {
        setChatLog([{ id: uid("sys"), from: "system", text: "SYSTEM: Awaiting contract acceptance…" }]);
      }
      if (!merged.profile && !localStorage.getItem(INTRO_KEY)) setShowInitScreen(true);
    }
    loadState(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayKey]);

  useEffect(() => { if (!mounted) return; dbSave(save).catch(() => {}); try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch {} }, [save, mounted]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatLog]);
  useEffect(() => { return () => { if (completionTimerRef.current) clearTimeout(completionTimerRef.current); }; }, []);
  useEffect(() => {
    if (!mounted) return;
    const newRank = calcRank(save.level);
    if (prevRankRef.current !== null && prevRankRef.current !== newRank) {
      setRankNotice(newRank); const t = setTimeout(() => setRankNotice(null), 2500);
      prevRankRef.current = newRank; return () => clearTimeout(t);
    }
    prevRankRef.current = newRank;
  }, [save.level, mounted]);
  useEffect(() => {
    if (!mounted) return;
    const handleScroll = () => {
      const scrollY = window.scrollY + 90; let active: SectionId = "quests";
      for (const sid of ["quests", "shop", "character", "system"] as SectionId[]) {
        const el = document.getElementById(sid);
        if (el && el.getBoundingClientRect().top + window.scrollY <= scrollY) active = sid;
      }
      setActiveSection(active);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mounted]);
  useEffect(() => {
    const contractVisible = !showInitScreen && (!save.profile || save.profile.accepted !== true);
    if (!contractVisible) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") { setSave((s) => ({ ...s, profile: { accepted: false, avatarName: "", avatarSigil: "blade", age: "", occupation: "", focusAreas: [], category: "generic" } })); systemSay("SYSTEM: CONTRACT DECLINED."); }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showInitScreen, save.profile]);
  useEffect(() => {
    if (!mounted || !save.profile || !save.dailyQuests.length) return;
    const key = save.dailyQuests.map((q) => q.id).join(",");
    if (key === questFlavorKeyRef.current) return;
    questFlavorKeyRef.current = key; setQuestFlavors({});
    void callQuestmaster(save.dailyQuests); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save.dailyQuests, mounted]);
  useEffect(() => {
    if (!mounted) return;
    if (save.penaltyActive && !prevPenaltyRef.current) void callWarden();
    prevPenaltyRef.current = save.penaltyActive; // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save.penaltyActive, mounted]);
  const showAvatar = !!save.profile && save.profile.accepted === true && !save.profile.avatarName;
  const shouldShowJobSelection = profileReady && save.pathUnlocked && !save.selectedPath;
  useEffect(() => {
    if (!mounted || !shouldShowJobSelection || paths.length === 0) return;
    void callCatalyst(paths); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldShowJobSelection, mounted]);

  // ── Event handlers ────────────────────────────────────────────────────────
  async function handleLogout() { const supabase = createClient(); await supabase.auth.signOut(); window.location.href = "/login"; }
  function scrollToSection(id: string) { const el = document.getElementById(id); if (!el) return; window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" }); }
  function dismissInitScreen() { setShowInitScreen(false); try { localStorage.setItem(INTRO_KEY, "1"); } catch {} }

  function ingestInitAnswer(msg: string) {
    setSave((s: SaveState) => {
      const cur = ensureProfile(s.profile);
      if (!cur.avatarName) return s;
      if (!cur.age) return { ...s, profile: { ...cur, age: msg.trim() } };
      if (!cur.occupation) { const occ = msg.trim(); return { ...s, profile: { ...cur, occupation: occ, category: categorizeOccupation(occ) } }; }
      if (cur.focusAreas.length < 3) {
        const fa = [...cur.focusAreas, msg.trim()].slice(0, 3);
        const np = { ...cur, focusAreas: fa };
        return fa.length === 3 ? { ...s, profile: np, dailyQuests: generateDailyQuests(np), lastDayKey: dayKeyLocal() } : { ...s, profile: np };
      }
      return s;
    });
  }

  function submitChat(e: React.FormEvent) {
    e.preventDefault(); const msg = chatInput.trim(); if (!msg) return;
    setChatLog((p) => [...p, { id: uid("usr"), from: "user", text: msg }]); setChatInput("");
    if (!profileReady) { ingestInitAnswer(msg); void callAgent(msg); return; }
    const m = msg.toLowerCase();
    if      (m === "quests")    scrollToSection("quests");
    else if (m === "shop")      scrollToSection("shop");
    else if (m === "character") scrollToSection("character");
    else if (m === "system")    scrollToSection("system");
    else                        void callAgent(msg, "system");
  }

  function toggleQuest(id: string) {
    if (save.penaltyActive) return;
    const quest = save.dailyQuests.find((q) => q.id === id);
    if (quest && !quest.completed) { if (completionTimerRef.current) clearTimeout(completionTimerRef.current); setLastCompletedId(id); completionTimerRef.current = setTimeout(() => setLastCompletedId(null), 700); }
    setSave((s) => {
      const idx = s.dailyQuests.findIndex((q) => q.id === id); if (idx < 0) return s;
      const before = s.dailyQuests[idx]; const after = !before.completed;
      const dailyQuests = s.dailyQuests.map((q) => q.id === id ? { ...q, completed: after } : q);
      let xp = s.xp; let gold = s.gold;
      const mult = s.selectedPath?.multipliers?.[before.tag];
      const rxp = mult ? Math.round(before.xp * mult) : before.xp;
      const rgold = mult ? Math.round(before.gold * mult) : before.gold;
      if (!before.completed && after)       { xp += rxp;                  gold += rgold; }
      else if (before.completed && !after)  { xp = Math.max(0, xp - rxp); gold = Math.max(0, gold - rgold); }
      const newLevel = calcLevelFromXp(xp);
      return { ...s, dailyQuests, xp, gold, level: newLevel, pathUnlocked: s.pathUnlocked || newLevel >= 10 };
    });
  }

  function completePenaltyQuest() {
    setSave((s) => { const pq = s.penaltyQuest; if (!pq) return { ...s, penaltyActive: false }; const xp = s.xp + pq.xp; const gold = s.gold + pq.gold; const nl = calcLevelFromXp(xp); return { ...s, xp, gold, level: nl, pathUnlocked: s.pathUnlocked || nl >= 10, penaltyActive: false, penaltyQuest: undefined }; });
    systemSay("PENALTY RESOLVED. ACCESS RESTORED.");
  }

  function completeGreatQuest() {
    setSave((s) => { const gq = s.greatQuest; if (!gq) return s; const xp = s.xp + gq.xp; const gold = s.gold + gq.gold; const nl = calcLevelFromXp(xp); return { ...s, xp, gold, level: nl, pathUnlocked: s.pathUnlocked || nl >= 10, decayActive: false, rusted: false, failureDays: 0, greatQuest: undefined }; });
    systemSay("SYSTEM LIGHT RESTORED. NEON EFFECTS REACTIVATED.");
  }

  function selectPath(p: JobPath) { setSave((s) => ({ ...s, selectedPath: p })); systemSay(`JOB CHANGE CONFIRMED: ${p.name}`); systemSay("REWARD MULTIPLIERS APPLIED."); }

  function buyItem(itemId: string) {
    if (save.penaltyActive) return;
    const item = ITEM_POOL.find((i) => i.id === itemId); if (!item) return;
    setSave((s) => { if (s.inventory.ownedIds.includes(itemId) || s.gold < item.cost) return s; return { ...s, gold: s.gold - item.cost, inventory: { ...s.inventory, ownedIds: [...s.inventory.ownedIds, itemId] } }; });
  }

  function equipItem(itemId: string) {
    if (save.penaltyActive) return;
    const item = ITEM_POOL.find((i) => i.id === itemId); if (!item) return;
    setSave((s) => { if (!s.inventory.ownedIds.includes(itemId)) return s; return { ...s, inventory: { ...s.inventory, equipped: { ...s.inventory.equipped, [item.slot]: itemId } } }; });
  }

  // ── Glow classes & flags ──────────────────────────────────────────────────
  const HUD_GLOW = "shadow-[0_0_20px_rgba(168,85,247,0.55)]";
  const HUD_GLOW_SOFT = "shadow-[0_0_16px_rgba(168,85,247,0.35)]";
  const locked = save.penaltyActive;

  if (!mounted) return <div className="min-h-dvh bg-black" />;

  return (
    <div className={`bg-black text-zinc-100 ${save.rusted ? "system-rusted" : ""}`}>
      <ContractModal
        visible={!showInitScreen && (!save.profile || save.profile.accepted !== true)}
        onAccept={() => { setSave((s) => ({ ...s, profile: { accepted: true, avatarName: "", avatarSigil: "blade", age: "", occupation: "", focusAreas: [], category: "generic" } })); systemSay("SYSTEM: CONTRACT ACCEPTED."); }}
        onDecline={() => { setSave((s) => ({ ...s, profile: { accepted: false, avatarName: "", avatarSigil: "blade", age: "", occupation: "", focusAreas: [], category: "generic" } })); systemSay("SYSTEM: CONTRACT DECLINED."); }}
      />
      <AvatarModal visible={showAvatar} avatarInput={avatarInput} sigilChoice={sigilChoice}
        onAvatarInputChange={setAvatarInput} onSigilChange={setSigilChoice}
        onConfirm={() => { const name = avatarInput.trim(); if (!name) return; setSave((s) => ({ ...s, profile: { ...ensureProfile(s.profile), avatarName: name, avatarSigil: sigilChoice } })); setAvatarInput(""); systemSay(`SYSTEM: Identity confirmed. Welcome, ${name}.`); void callAgent(`My hunter name is ${name} and my sigil is ${sigilChoice}.`); }}
      />
      <AwakeningScreen
        visible={introStage === "awakening"}
        onComplete={(appearance) => {
          setSave((s) => ({ ...s, profile: { ...ensureProfile(s.profile), awakeningDone: true, appearance } }));
          systemSay("SYSTEM: Initialization complete. Welcome, Hunter.");
        }}
      />
      <SystemInterviewScreen
        visible={introStage === "interview"}
        chatLog={chatLog}
        chatInput={chatInput}
        aiThinking={aiThinking}
        lastSystemMsgId={lastSystemMsgId}
        chatEndRef={chatEndRef}
        onChatInputChange={setChatInput}
        onSubmit={submitChat}
      />
      <JobSelectionModal visible={shouldShowJobSelection} paths={paths} catalystIntro={catalystIntro} occupation={save.profile?.occupation ?? ""} locked={locked} onSelectPath={selectPath} HUD_GLOW={HUD_GLOW} HUD_GLOW_SOFT={HUD_GLOW_SOFT} />
      <CorruptionLockdown visible={save.penaltyActive} penaltyQuest={save.penaltyQuest} failureDays={save.failureDays} decayActive={save.decayActive} wardenMsg={wardenMsg} onComplete={completePenaltyQuest} />
      <RankUpToast rankNotice={rankNotice} />
      <InitCinematic visible={showInitScreen} selectedArchetype={selectedArchetype} lastDayKey={save.lastDayKey} onSelectArchetype={setSelectedArchetype} onDismiss={dismissInitScreen} />

      {!showInitScreen && introStage === "done" && (
        <>
          <Navbar xp={save.xp} gold={save.gold} level={save.level} avatarName={save.profile?.avatarName} />
          <Sidebar activeSection={activeSection} profileReady={profileReady} locked={locked} onNavigate={scrollToSection} />
          <ChatPanel chatLog={chatLog} chatInput={chatInput} aiThinking={aiThinking} locked={locked} profileReady={profileReady} lastSystemMsgId={lastSystemMsgId} chatEndRef={chatEndRef} onChatInputChange={setChatInput} onSubmit={submitChat} />
          <main className="hud-main">
            {profileReady ? (
              <>
                <QuestDashboard quests={save.dailyQuests} questFlavors={questFlavors} lastCompletedId={lastCompletedId} lastDayKey={save.lastDayKey} selectedPath={save.selectedPath} penaltyActive={save.penaltyActive} decayActive={save.decayActive} greatQuest={save.greatQuest} onToggleQuest={toggleQuest} onCompleteGreatQuest={completeGreatQuest} />
                <div className="mb-12 h-px bg-white/6" />
                <Armory ownedIds={save.inventory.ownedIds} equipped={save.inventory.equipped} gold={save.gold} penaltyActive={save.penaltyActive} rusted={save.rusted} onBuy={buyItem} onEquip={equipItem} />
                <div className="mb-12 h-px bg-white/6" />
                <CharacterScreen ownedIds={save.inventory.ownedIds} equipped={save.inventory.equipped} rusted={save.rusted} itemPool={ITEM_POOL} appearance={save.profile?.appearance} />
                <div className="mb-12 h-px bg-white/6" />
                <SystemStatus profile={save.profile} failureDays={save.failureDays} selectedPath={save.selectedPath} pathUnlocked={save.pathUnlocked} penaltyActive={save.penaltyActive} decayActive={save.decayActive} profileReady={profileReady} onLogout={handleLogout} />
              </>
            ) : (
              <SystemStatus profile={save.profile} failureDays={save.failureDays} selectedPath={save.selectedPath} pathUnlocked={save.pathUnlocked} penaltyActive={save.penaltyActive} decayActive={save.decayActive} profileReady={profileReady} onLogout={handleLogout} />
            )}
          </main>
        </>
      )}
    </div>
  );
}
