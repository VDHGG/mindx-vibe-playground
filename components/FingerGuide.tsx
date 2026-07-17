"use client";

import { fingerForKey, FINGER_ORDER, FINGER_LABELS, type FingerId } from "@/lib/typing/fingers";

type Props = {
  targetChar: string;
  errorFlash: boolean;
};

export function FingerGuide({ targetChar, errorFlash }: Props) {
  const active: FingerId | null = targetChar ? fingerForKey(targetChar) : null;
  const display = targetChar === " " ? "SPACE" : targetChar || "—";

  return (
    <div className="hud-panel rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-sky-soft">FINGER GUIDE · QWERTY</p>
        <p
          className={`font-mono-hud text-2xl font-bold transition-colors duration-200 ${
            errorFlash ? "text-alert" : "text-white"
          }`}
          aria-live="polite"
        >
          NEXT: <span className={errorFlash ? "text-alert" : "text-hud"}>{display}</span>
        </p>
      </div>
      <div className="mt-4 flex items-end justify-center gap-1.5 sm:gap-2" aria-hidden="true">
        {FINGER_ORDER.map((id) => {
          const on = id === active;
          const isThumb = id === "thumb";
          return (
            <div key={id} className="flex flex-col items-center gap-1">
              <div
                className={`rounded-sm transition-colors duration-200 ${
                  isThumb ? "h-10 w-14 sm:h-12 sm:w-16" : "h-16 w-7 sm:h-20 sm:w-9"
                } ${
                  on
                    ? errorFlash
                      ? "bg-alert shadow-[0_0_14px_rgba(255,77,109,0.7)]"
                      : "bg-hud shadow-[0_0_14px_rgba(92,240,255,0.7)]"
                    : "bg-white/15"
                }`}
              />
              <span className={`font-mono-hud text-sm ${on ? "text-white" : "text-white/55"}`}>
                {FINGER_LABELS[id].replace(/^(L|R) /, "")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
