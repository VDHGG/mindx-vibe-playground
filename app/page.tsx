"use client";

import Link from "next/link";
import { SoftGateDesktop } from "@/components/SoftGateDesktop";
import { useAuth } from "@/components/AuthProvider";
import { STAGES } from "@/lib/typing/stages";

export default function HomePage() {
  const { user, loading } = useAuth();

  return (
    <SoftGateDesktop>
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <p className="font-pixel text-[10px] text-sky-soft hud-glow">MINDX ARCADE · DESKTOP</p>
        <h1 className="font-pixel mt-4 text-xl leading-relaxed text-hud hud-glow sm:text-3xl">
          VIBE
          <br />
          PLAYGROUND
        </h1>
        <p className="mt-4 max-w-2xl font-mono-hud text-2xl text-white/80">
          Pilot the Vista. Clean prompts destroy aliens/asteroids. Each typo costs 1 ERR (ship HP). High scores stay in
          this browser.
        </p>

        {!loading && !user && (
          <div className="hud-panel mt-8 flex flex-wrap items-center gap-4 rounded-lg p-4">
            <p className="font-mono-hud text-xl text-blaze">Login required to play stages.</p>
            <Link
              href="/register"
              className="btn-solid btn-orange px-4 py-2 font-pixel text-[10px]"
            >
              CREATE PLAYER
            </Link>
            <Link href="/login" className="btn-solid btn-ghost px-4 py-2 font-pixel text-[10px]">
              LOGIN
            </Link>
          </div>
        )}

        {user && (
          <div className="hud-panel mt-8 rounded-lg p-4">
            <p className="font-pixel text-[9px] text-hud">PLAYER @{user.username}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {STAGES.map((stage) => {
                const hs = user.highScores?.[stage.id];
                return (
                  <div key={stage.id} className="rounded border border-hud/20 bg-void/50 px-3 py-2">
                    <p className="font-mono-hud text-lg text-white/80">{stage.title}</p>
                    <p className="font-mono-hud text-xl text-hud">
                      {hs ? (
                        <>
                          BEST {hs.score} <span className="text-mist/45">· {hs.wpm} WPM</span>
                        </>
                      ) : (
                        <span className="text-mist/35">No score</span>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {STAGES.map((stage) => {
            const href = user ? `/play/${stage.id}` : "/login";
            const hs = user?.highScores?.[stage.id];
            return (
              <Link
                key={stage.id}
                href={href}
                className="stage-card group btn-arcade block rounded-lg p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hud"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-pixel text-[10px] text-hud">STAGE {stage.level}</span>
                  <span className="rounded border border-hud/30 px-2 py-0.5 font-mono-hud text-base text-mist/60">
                    {hs ? `BEST ${hs.score}` : stage.subtitle}
                  </span>
                </div>
                <h2 className="font-pixel mt-4 text-xs text-hud transition-colors duration-200 group-hover:text-sky-soft sm:text-sm">
                  {stage.title}
                </h2>
                <p className="mt-3 font-mono-hud text-xl leading-snug text-white/75">{stage.blurb}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-pixel text-[10px] text-blaze">
                  {user ? "PRESS START" : "LOGIN TO PLAY"}
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </span>
              </Link>
            );
          })}
        </div>

        <p className="mt-12 font-mono-hud text-lg text-white/55">
          Rules: 2:00 · ship HP = 10 ERR · clean prompt attacks · US QWERTY · no BGM
        </p>
      </main>
    </SoftGateDesktop>
  );
}
