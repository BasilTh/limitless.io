import React from "react";

interface InfoCardProps {
  title: string;
  accent: string;
  glow: boolean;
  children: React.ReactNode;
}

export function InfoCard({ title, accent, glow, children }: InfoCardProps) {
  return (
    <div className={["relative rounded-2xl border border-white/10 bg-black/45 p-4 backdrop-blur-xl overflow-hidden", glow ? "glow-common" : ""].join(" ")}>
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${accent}55, transparent)` }} />
      <div className="flex items-center gap-1.5 mb-2">
        <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: accent, boxShadow: `0 0 6px ${accent}` }} />
        <div className="text-[10px] font-bold tracking-[0.18em] uppercase" style={{ color: `${accent}bb` }}>{title}</div>
      </div>
      <div>{children}</div>
    </div>
  );
}

export default InfoCard;
