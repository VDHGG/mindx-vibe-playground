"use client";

import { useRef, useState } from "react";
import type { FinishReason } from "@/lib/typing/engine";

type Props = {
  stageTitle: string;
  playerName?: string;
  wpm: number;
  accuracy: number;
  errors: number;
  maxErrors: number;
  correctChars: number;
  elapsedMs: number;
  finishReason: FinishReason | null;
  score: number;
  isNewRecord?: boolean;
  bestScore?: number;
};

function formatMs(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

function outcomeCopy(reason: FinishReason | null) {
  switch (reason) {
    case "errors":
      return { title: "SHIP DESTROYED", note: "ERR depleted (10 typing errors = ship HP). Check stats and retry." };
    case "timer":
      return { title: "TIME UP", note: "2:00 reached. Here's what you scored." };
    case "content":
      return { title: "SECTOR CLEAR", note: "You cleared the prompt bank. Nice run." };
    default:
      return { title: "RUN COMPLETE", note: "Session finished." };
  }
}

export function CertificateCard({
  stageTitle,
  playerName = "Player",
  wpm,
  accuracy,
  errors,
  maxErrors,
  correctChars,
  elapsedMs,
  finishReason,
  score,
  isNewRecord,
  bestScore,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const outcome = outcomeCopy(finishReason);
  const failed = finishReason === "errors";

  const download = async () => {
    if (!ref.current || busy) return;
    setBusy(true);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(ref.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#070b14",
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `vibe-playground-${stageTitle.toLowerCase().replace(/\s+/g, "-")}.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div ref={ref} className="hud-panel rounded-lg p-6 sm:p-8">
        <p className="font-pixel text-[9px] text-sky-soft">MINDX · VIBE PLAYGROUND</p>
        <h3 className={`font-pixel mt-3 text-sm sm:text-base ${failed ? "text-alert" : "text-white"}`}>
          {outcome.title}
        </h3>
        {isNewRecord && <p className="mt-2 font-pixel text-[10px] text-blaze">NEW HIGH SCORE</p>}
        <p className="mt-2 font-mono-hud text-xl text-white/80">{outcome.note}</p>
        <p className="mt-3 font-mono-hud text-xl text-hud">Player: @{playerName}</p>
        <p className="font-mono-hud text-lg text-white/70">Stage: {stageTitle}</p>
        <p className="mt-2 font-mono-hud text-2xl text-blaze">
          Score {score}
          {typeof bestScore === "number" ? <span className="text-white/55"> · Best {bestScore}</span> : null}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          <div className="rounded border border-hud/30 bg-void/80 p-3">
            <p className="font-pixel text-sm text-hud tabular-nums">{wpm}</p>
            <p className="font-mono-hud text-base text-white/60">WPM</p>
          </div>
          <div className="rounded border border-hud/30 bg-void/80 p-3">
            <p className="font-pixel text-sm text-ok tabular-nums">{accuracy}%</p>
            <p className="font-mono-hud text-base text-white/60">Accuracy</p>
          </div>
          <div className="rounded border border-hud/30 bg-void/80 p-3">
            <p className={`font-pixel text-sm tabular-nums ${failed ? "text-alert" : "text-hud"}`}>
              {errors}/{maxErrors}
            </p>
            <p className="font-mono-hud text-base text-white/60">ERR</p>
          </div>
          <div className="rounded border border-hud/30 bg-void/80 p-3">
            <p className="font-pixel text-[11px] text-blaze tabular-nums">{formatMs(elapsedMs)}</p>
            <p className="font-mono-hud text-base text-white/60">Time</p>
          </div>
        </div>
        <p className="mt-5 font-mono-hud text-lg text-white/55">
          Correct keys: {correctChars} · Saved in this browser · Vibe Coding
        </p>
      </div>
      <button
        type="button"
        onClick={download}
        disabled={busy}
        className="btn-solid btn-orange px-5 py-3 font-pixel text-[10px] disabled:opacity-60"
      >
        {busy ? "..." : "DOWNLOAD RESULT PNG"}
      </button>
    </div>
  );
}
