"use client";

import { useEffect, useState } from "react";

export function SoftGateDesktop({ children }: { children: React.ReactNode }) {
  const [isCoarse, setIsCoarse] = useState(false);
  const [checked, setChecked] = useState(false);
  const [bypass, setBypass] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const narrow = window.matchMedia("(max-width: 768px)");
    const update = () => setIsCoarse(mq.matches || narrow.matches);
    update();
    setChecked(true);
    mq.addEventListener("change", update);
    narrow.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      narrow.removeEventListener("change", update);
    };
  }, []);

  if (!checked) {
    return (
      <div className="mx-auto flex min-h-[40vh] max-w-lg items-center justify-center px-4">
        <p className="font-mono-hud text-xl text-white/60">Loading...</p>
      </div>
    );
  }

  if (isCoarse && !bypass) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <h2 className="font-pixel text-sm text-hud">DESKTOP ONLY</h2>
        <p className="mt-4 font-mono-hud text-2xl text-white/80">
          This arcade needs a physical keyboard. Open on a computer.
        </p>
        <button
          type="button"
          onClick={() => setBypass(true)}
          className="btn-solid btn-ghost mt-6 px-4 py-2 font-pixel text-[10px]"
        >
          CONTINUE ANYWAY
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
