"use client";

import type { EngineSnapshot } from "@/lib/typing/engine";

function formatMs(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

type Props = {
  snap: EngineSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  paused: boolean;
};

export function TypingHud({ snap, muted, onToggleMute, paused }: Props) {
  const prompt = snap.currentPrompt;
  const before = prompt.slice(0, snap.charIndex);
  const current = prompt[snap.charIndex] ?? "";
  const after = prompt.slice(snap.charIndex + 1);
  const errorFlash = Date.now() < snap.errorFlashUntil;
  const hullCritical = snap.hull <= 2;
  const tainted = snap.errorsThisPrompt > 0;

  return (
    <div className="space-y-3">
      <div className="hud-panel flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-hud text-2xl tabular-nums text-white">
          <span className="inline-flex items-center gap-2" title="Ship HP = remaining error budget (ERR)">
            <span className="font-bold text-sky-soft">ERR</span>
            <span className="inline-flex gap-0.5">
              {Array.from({ length: snap.maxErrors }).map((_, i) => (
                <span
                  key={i}
                  className={`inline-block h-3.5 w-3.5 rounded-sm ${
                    i < snap.hull
                      ? hullCritical
                        ? "bg-alert shadow-[0_0_8px_rgba(255,77,109,0.85)]"
                        : "bg-ok shadow-[0_0_8px_rgba(74,222,128,0.7)]"
                      : "bg-white/15"
                  }`}
                />
              ))}
            </span>
            <span className={`font-bold ${hullCritical ? "text-alert" : "text-ok"}`}>
              {snap.hull}/{snap.maxErrors}
            </span>
          </span>
          <span>
            WPM <span className="font-bold text-hud">{snap.wpm}</span>
          </span>
          <span>
            ACC <span className="font-bold text-ok">{snap.accuracy}%</span>
          </span>
          <span>
            TIME <span className="font-bold text-blaze">{formatMs(snap.remainingMs)}</span>
          </span>
          <span className={snap.encounter === "monster" ? "text-sky-soft" : "text-blaze"}>
            {snap.encounter === "monster" ? "ALIEN" : "ASTEROID"}
          </span>
          {tainted && <span className="font-bold text-alert">TAINTED</span>}
          {paused && <span className="font-bold text-blaze">PAUSED</span>}
        </div>
        <button type="button" onClick={onToggleMute} className="btn-solid btn-ghost px-3 py-1.5 font-mono-hud text-lg">
          {muted ? "UNMUTE" : "MUTE SFX"}
        </button>
      </div>

      <div
        className={`hud-panel rounded-lg px-4 py-5 transition-colors duration-200 ${
          errorFlash ? "border-alert bg-alert/15" : ""
        }`}
      >
        <p className="mb-2 font-pixel text-[9px] text-sky-soft">
          PROMPT {snap.promptIndex + 1} · {snap.encounter === "monster" ? "DESTROY RAIDER" : "DESTROY ASTEROID"}
        </p>
        <p className="font-mono-hud break-words text-3xl leading-snug tracking-wide text-white">
          <span className="text-white/45">{before}</span>
          <span
            className={`rounded px-1.5 ${
              errorFlash ? "bg-alert text-white" : "bg-hud text-void underline decoration-2 decoration-blaze"
            }`}
          >
            {current === " " ? "␣" : current}
          </span>
          <span className="text-white">{after}</span>
        </p>
        <p className="mt-2 font-mono-hud text-lg text-white/75">
          Clean clear = attack · Each typo costs 1 ERR (ship HP)
        </p>
      </div>
    </div>
  );
}
