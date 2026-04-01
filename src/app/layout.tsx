import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";

// Global styles should be imported in the root layout in the App Router. :contentReference[oaicite:0]{index=0}
import "./globals.css";
import "./SystemGlow.css";

const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "limitless.io",
  description: "Solo Leveling-inspired productivity HUD",
}; // Static metadata is exported from layout/page in App Router. :contentReference[oaicite:1]{index=1}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mono.className}>
      <body className="min-h-dvh bg-black text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
