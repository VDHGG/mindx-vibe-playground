"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TypingEngine, type EngineSnapshot } from "@/lib/typing/engine";
import { getStage, MAX_ERRORS, type StageId } from "@/lib/typing/stages";
import { promptsForStage } from "@/lib/content";
import { playError, playFinish, playOk, resumeAudio, setMuted, isMuted } from "@/lib/audio/sfx";
import { TypingHud } from "@/components/TypingHud";
import { FingerGuide } from "@/components/FingerGuide";
import { useAuth } from "@/components/AuthProvider";
import type { StageHighScore } from "@/lib/auth/types";
import { computeScoreClient } from "@/lib/auth/score";
import { submitHighScoreLocal } from "@/lib/auth/localStore";

const StageCanvas = dynamic(
  () => import("@/components/StageCanvas").then((m) => m.StageCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="playfield-frame flex h-[360px] items-center justify-center rounded-xl font-mono-hud text-xl text-white/60">
        Loading playfield...
      </div>
    ),
  },
);

const CertificateCard = dynamic(
  () => import("@/components/CertificateCard").then((m) => m.CertificateCard),
  { ssr: false },
);

type Props = { stageId: StageId };

export function PlaySession({ stageId }: Props) {
  const stage = getStage(stageId)!;
  const prompts = useMemo(() => promptsForStage(stageId), [stageId]);
  const { user, loading, setHighScores } = useAuth();
  const router = useRouter();

  const [engine] = useState(() => new TypingEngine(prompts, stage.durationMs, MAX_ERRORS));
  const [snap, setSnap] = useState<EngineSnapshot>(() => engine.getSnapshot());
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [scoreSaving, setScoreSaving] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [best, setBest] = useState<StageHighScore | null>(null);
  const savedRef = useRef(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user?.highScores?.[stageId]) {
      setBest(user.highScores[stageId] ?? null);
    }
  }, [user, stageId]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    return engine.subscribe((event) => {
      if (event.type === "correct") playOk();
      if (event.type === "error") {
        playError();
        window.setTimeout(() => setSnap(engine.getSnapshot()), 320);
      }
      if (event.type === "encounterResolved") {
        if (event.success) playOk();
        else playError();
      }
      if (event.type === "finished") playFinish();
      setSnap(engine.getSnapshot());
    });
  }, [engine]);

  useEffect(() => {
    if (!started || paused || snap.finished) return;
    const id = window.setInterval(() => {
      setSnap(engine.tick());
    }, 250);
    return () => clearInterval(id);
  }, [engine, started, paused, snap.finished]);

  useEffect(() => {
    if (!snap.finished || !snap.finishReason || !user || savedRef.current) return;
    savedRef.current = true;
    setScoreSaving(true);
    try {
      const result = submitHighScoreLocal({
        stageId,
        wpm: snap.wpm,
        accuracy: snap.accuracy,
        errors: snap.errors,
        correctChars: snap.correctChars,
        elapsedMs: snap.elapsedMs,
        finishReason: snap.finishReason,
      });
      if ("error" in result) return;
      setHighScores(result.highScores);
      setBest(result.record);
      setIsNewRecord(result.updated);
    } finally {
      setScoreSaving(false);
    }
  }, [snap, stageId, user, setHighScores]);

  const begin = useCallback(async () => {
    if (started || snap.finished) return;
    await resumeAudio();
    engine.start();
    setStarted(true);
    setPaused(false);
    setSnap(engine.getSnapshot());
  }, [engine, started, snap.finished]);

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (snap.finished) return;
      if (!started) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          void begin();
        }
        return;
      }
      if (e.key === "Escape") {
        setPaused((p) => !p);
        return;
      }
      if (paused) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " || e.key.length === 1) e.preventDefault();
      setSnap(engine.handleKey(e.key));
    },
    [engine, started, paused, snap.finished, begin],
  );

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  const retry = () => {
    engine.reset();
    savedRef.current = false;
    setIsNewRecord(false);
    setStarted(false);
    setPaused(false);
    setSnap(engine.getSnapshot());
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
  };

  const errorFlash = Date.now() < snap.errorFlashUntil;
  const runScore = computeScoreClient(snap.wpm, snap.accuracy, snap.correctChars);
  const personalBest = best ?? user?.highScores?.[stageId] ?? null;

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center font-mono-hud text-2xl text-white/60">
        Checking player session...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6">
      <div className="hud-panel flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-4">
        <div>
          <p className="font-pixel text-[10px] uppercase tracking-wide text-sky-soft">{stage.subtitle}</p>
          <h1 className="font-pixel mt-2 text-base leading-relaxed text-white sm:text-lg">{stage.title}</h1>
          <p className="mt-2 font-mono-hud text-xl text-white/90">
            @{user.username} · ERR {snap.hull}/{snap.maxErrors} · 2:00
            {personalBest ? (
              <>
                {" "}
                · BEST <span className="font-bold text-blaze">{personalBest.score}</span>
              </>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className="btn-solid btn-ghost px-4 py-2 font-pixel text-[10px]">
            MENU
          </Link>
          {started && !snap.finished && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="btn-solid btn-cyan px-4 py-2 font-pixel text-[10px]"
            >
              {paused ? "RESUME" : "PAUSE"}
            </button>
          )}
        </div>
      </div>

      {!snap.finished ? (
        <>
          <div className="relative">
            <StageCanvas
              stage={stageId}
              snap={snap}
              started={started}
              paused={paused}
              reducedMotion={reducedMotion}
            />
            {!started && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/70">
                <button
                  type="button"
                  onClick={() => void begin()}
                  className="btn-solid btn-orange px-8 py-4 font-pixel text-[12px]"
                  autoFocus
                >
                  LAUNCH
                </button>
                <p className="font-mono-hud text-xl text-white/80">Enter / Space / click · Esc = pause</p>
              </div>
            )}
          </div>
          <TypingHud snap={snap} muted={muted || isMuted()} onToggleMute={toggleMute} paused={paused} />
          <FingerGuide targetChar={snap.targetChar} errorFlash={errorFlash} />
        </>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="hud-panel rounded-lg p-6">
            <h2 className="font-pixel text-sm text-white">
              {snap.finishReason === "errors" ? "SHIP DESTROYED" : "RUN OVER"}
            </h2>
            {isNewRecord && <p className="mt-3 font-pixel text-[10px] text-blaze">NEW HIGH SCORE!</p>}
            <p className="mt-3 font-mono-hud text-xl text-white/85">
              {snap.finishReason === "errors"
                ? `ERR depleted — ${snap.maxErrors} typing errors (ship HP gone).`
                : snap.finishReason === "timer"
                  ? "Timer hit 0:00. Round stopped."
                  : "You cleared available prompts."}
            </p>
            <ul className="mt-5 space-y-1 font-mono-hud text-xl text-white/85">
              <li>
                Score: <span className="font-bold text-hud">{runScore}</span>
                {scoreSaving ? <span className="text-white/40"> · saving...</span> : null}
              </li>
              <li>
                WPM: <span className="font-bold text-hud">{snap.wpm}</span>
              </li>
              <li>
                Accuracy: <span className="font-bold text-ok">{snap.accuracy}%</span>
              </li>
              <li>
                ERR used:{" "}
                <span className={`font-bold ${snap.finishReason === "errors" ? "text-alert" : "text-hud"}`}>
                  {snap.errors}/{snap.maxErrors}
                </span>
              </li>
              <li>
                Correct keys: <span className="font-bold text-hud">{snap.correctChars}</span>
              </li>
              {best && (
                <li>
                  Personal best: <span className="font-bold text-blaze">{best.score}</span> ({best.wpm} WPM /{" "}
                  {best.accuracy}%)
                </li>
              )}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={retry} className="btn-solid btn-orange px-4 py-2 font-pixel text-[10px]">
                RETRY
              </button>
              <Link href="/" className="btn-solid btn-ghost px-4 py-2 font-pixel text-[10px]">
                STAGE SELECT
              </Link>
            </div>
          </div>
          <CertificateCard
            stageTitle={stage.title}
            playerName={user.username}
            wpm={snap.wpm}
            accuracy={snap.accuracy}
            errors={snap.errors}
            maxErrors={snap.maxErrors}
            correctChars={snap.correctChars}
            elapsedMs={snap.elapsedMs}
            finishReason={snap.finishReason}
            score={runScore}
            isNewRecord={isNewRecord}
            bestScore={best?.score}
          />
        </div>
      )}
    </div>
  );
}
