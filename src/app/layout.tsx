/**
 * Root Layout — Limitless.io v2.0
 *
 * Server Component (no "use client"). Establishes:
 *   - Share Tech Mono via next/font (zero-CLS font loading)
 *   - CYBERCORE void background (#030008)
 *   - Custom scrollbar + L-cursor from globals.css
 *   - OnboardingProvider (Client boundary) for journey FSM hydration
 *   - Metadata defaults (private app — crawlers blocked)
 */

import type { Metadata } from "next";
import { Share_Tech_Mono } from "next/font/google";
import "./globals.css";
import { OnboardingProvider } from "@/providers/OnboardingProvider";

const shareTechMono = Share_Tech_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-share-tech",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LIMITLESS // SYSTEM ONLINE",
    template: "%s // LIMITLESS",
  },
  description:
    "Your daily grind, gamified. Complete AI-generated quests, level your rank, build your legend.",
  robots: {
    index: false,   // Private app — no public indexing
    follow: false,
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={shareTechMono.variable} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <OnboardingProvider>{children}</OnboardingProvider>
      </body>
    </html>
  );
}
