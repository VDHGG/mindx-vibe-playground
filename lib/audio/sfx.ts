let ctx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

export function setMuted(value: boolean) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export async function resumeAudio() {
  const c = getCtx();
  if (c && c.state === "suspended") {
    await c.resume();
  }
}

function beep(freq: number, duration: number, type: OscillatorType, gain = 0.08) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;

  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  osc.connect(g);
  g.connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + duration);
}

export function playOk() {
  beep(660, 0.06, "sine", 0.06);
}

export function playError() {
  beep(180, 0.12, "square", 0.05);
}

export function playFinish() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((f, i) => {
    setTimeout(() => beep(f, 0.15, "triangle", 0.07), i * 90);
  });
}
