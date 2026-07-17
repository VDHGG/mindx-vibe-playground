"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

export function GameShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 scanlines" aria-hidden="true" />
      <header className="relative z-30 border-b border-hud/30 bg-void/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/" className="font-pixel btn-arcade text-[10px] text-hud hud-glow sm:text-xs">
            VIBE PLAYGROUND
          </Link>
          <div className="flex items-center gap-3 font-mono-hud text-lg">
            {!loading && user ? (
              <>
                <span className="hidden text-sky-soft sm:inline">@{user.username}</span>
                <button type="button" onClick={logout} className="btn-solid btn-ghost px-3 py-1 text-base">
                  Logout
                </button>
              </>
            ) : !loading ? (
              <>
                <Link href="/login" className="btn-solid btn-ghost px-3 py-1 text-base">
                  Login
                </Link>
                <Link href="/register" className="btn-solid btn-orange px-3 py-1 text-base">
                  Register
                </Link>
              </>
            ) : (
              <span className="text-white/40">...</span>
            )}
          </div>
        </div>
      </header>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
