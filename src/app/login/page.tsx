"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
      } else {
        router.push("/");
        router.refresh();
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        setError(error.message);
      } else {
        setMessage("Check your email to confirm your account.");
      }
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden font-mono">
      {/* Scanlines overlay */}
      <div className="scanlines pointer-events-none" />

      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 60% 40% at 50% 30%, rgba(168,85,247,0.08) 0%, transparent 70%)",
        }}
      />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-sm mx-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-[0.3em] text-white/90 uppercase">
            LIMITLESS
          </h1>
          <p className="text-xs text-white/30 tracking-widest mt-1 uppercase">
            Solo Leveling System
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6"
          style={{ boxShadow: "0 0 40px rgba(168,85,247,0.08)" }}
        >
          {/* Mode tabs */}
          <div className="flex mb-6 rounded-lg overflow-hidden border border-white/10">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); setMessage(null); }}
                className={[
                  "flex-1 py-2 text-xs font-bold tracking-widest uppercase transition-colors",
                  mode === m
                    ? "bg-purple-500/20 text-purple-400 border-b-2 border-purple-500"
                    : "text-white/30 hover:text-white/50",
                ].join(" ")}
              >
                {m === "login" ? "LOGIN" : "REGISTER"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-white/40 uppercase tracking-widest block mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/80 placeholder-white/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-purple-500/60"
                placeholder="hunter@system.io"
              />
            </div>

            <div>
              <label className="text-xs text-white/40 uppercase tracking-widest block mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/80 placeholder-white/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-purple-500/60"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400/80 border border-red-500/20 bg-red-500/5 rounded px-3 py-2">
                {error}
              </p>
            )}

            {message && (
              <p className="text-xs text-purple-400/80 border border-purple-500/20 bg-purple-500/5 rounded px-3 py-2">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg text-sm font-bold tracking-widest uppercase transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: loading ? "rgba(168,85,247,0.2)" : "rgba(168,85,247,0.25)",
                border: "1px solid rgba(168,85,247,0.4)",
                color: loading ? "rgba(168,85,247,0.5)" : "rgba(168,85,247,0.9)",
              }}
            >
              {loading
                ? "PROCESSING..."
                : mode === "login"
                ? "ENTER SYSTEM"
                : "CREATE HUNTER"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-white/15 mt-4 tracking-wider">
          SYSTEM v1.0 — AUTHORIZED ACCESS ONLY
        </p>
      </div>
    </div>
  );
}
