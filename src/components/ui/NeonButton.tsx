"use client";
import React from "react";

export interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  fullWidth?: boolean;
}

export function NeonButton({ children, variant = "primary", fullWidth = false, className = "", ...props }: NeonButtonProps) {
  const base = [
    "relative inline-flex items-center justify-center",
    "px-8 py-3 font-mono font-bold text-white",
    "transition-all duration-300 bg-black border-2 rounded-xl outline-none",
    "overflow-hidden group cursor-pointer",
    fullWidth ? "w-full" : "",
    variant === "primary"
      ? "border-[#a855f7] hover:shadow-[0_0_40px_#a855f7] hover:bg-[#a855f7]/10"
      : "border-white/20 hover:border-white/40 hover:bg-white/5",
    "disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none",
    className,
  ].filter(Boolean).join(" ");

  return (
    <button className={base} {...props}>
      {/* Glow floor line */}
      <span
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[2px] bg-white opacity-50 blur-[2px] transition-all duration-500 group-hover:w-full group-hover:opacity-100"
        aria-hidden="true"
      />
      <span className="relative z-10">{children}</span>
    </button>
  );
}

export default NeonButton;
