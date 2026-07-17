export type FinishReason = "content" | "timer" | "errors";

export type EncounterKind = "monster" | "obstacle";

export type EngineSnapshot = {
  prompts: string[];
  promptIndex: number;
  charIndex: number;
  currentPrompt: string;
  targetChar: string;
  typedInPrompt: string;
  correctChars: number;
  errors: number;
  maxErrors: number;
  /** Remaining hull = maxErrors - errors (ERR is the ship's HP). */
  hull: number;
  errorsThisPrompt: number;
  encounter: EncounterKind;
  startedAt: number | null;
  endedAt: number | null;
  durationMs: number;
  finished: boolean;
  finishReason: FinishReason | null;
  errorFlashUntil: number;
  advancePulse: number;
  resolvePulse: number;
  lastResolve: null | {
    at: number;
    encounter: EncounterKind;
    success: boolean;
  };
  elapsedMs: number;
  wpm: number;
  accuracy: number;
  remainingMs: number;
  timeUp: boolean;
};

export type EngineEvent =
  | { type: "correct"; char: string; promptComplete: boolean }
  | { type: "error"; expected: string; got: string; errors: number }
  | {
      type: "encounterResolved";
      encounter: EncounterKind;
      success: boolean;
      promptIndex: number;
    }
  | { type: "finished"; reason: FinishReason };

type Listener = (event: EngineEvent, state: EngineSnapshot) => void;

function calcWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.round(correctChars / 5 / minutes);
}

function calcAccuracy(correct: number, errors: number): number {
  const total = correct + errors;
  if (total === 0) return 100;
  return Math.round((correct / total) * 100);
}

export function encounterForIndex(index: number): EncounterKind {
  return index % 2 === 0 ? "monster" : "obstacle";
}

export class TypingEngine {
  private prompts: string[];
  private promptIndex = 0;
  private charIndex = 0;
  private correctChars = 0;
  private errors = 0;
  private errorsThisPrompt = 0;
  private startedAt: number | null = null;
  private endedAt: number | null = null;
  private durationMs: number;
  private maxErrors: number;
  private finished = false;
  private finishReason: FinishReason | null = null;
  private errorFlashUntil = 0;
  private advancePulse = 0;
  private resolvePulse = 0;
  private lastResolve: EngineSnapshot["lastResolve"] = null;
  private timeUp = false;
  private listeners = new Set<Listener>();

  constructor(prompts: string[], durationMs: number, maxErrors = 10) {
    this.prompts = prompts.length > 0 ? prompts : ["asdf"];
    this.durationMs = durationMs;
    this.maxErrors = maxErrors;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(event: EngineEvent) {
    const snap = this.getSnapshot();
    this.listeners.forEach((l) => l(event, snap));
  }

  getSnapshot(now = Date.now()): EngineSnapshot {
    const currentPrompt = this.prompts[this.promptIndex] ?? "";
    const started = this.startedAt ?? now;
    const endBound = this.endedAt ?? now;
    const elapsedMs = this.startedAt ? Math.max(0, endBound - started) : 0;
    const remainingMs = Math.max(0, this.durationMs - elapsedMs);

    return {
      prompts: this.prompts,
      promptIndex: this.promptIndex,
      charIndex: this.charIndex,
      currentPrompt,
      targetChar: currentPrompt[this.charIndex] ?? "",
      typedInPrompt: currentPrompt.slice(0, this.charIndex),
      correctChars: this.correctChars,
      errors: this.errors,
      maxErrors: this.maxErrors,
      hull: Math.max(0, this.maxErrors - this.errors),
      errorsThisPrompt: this.errorsThisPrompt,
      encounter: encounterForIndex(this.promptIndex),
      startedAt: this.startedAt,
      endedAt: this.endedAt,
      durationMs: this.durationMs,
      finished: this.finished,
      finishReason: this.finishReason,
      errorFlashUntil: this.errorFlashUntil,
      advancePulse: this.advancePulse,
      resolvePulse: this.resolvePulse,
      lastResolve: this.lastResolve,
      elapsedMs,
      wpm: calcWpm(this.correctChars, elapsedMs),
      accuracy: calcAccuracy(this.correctChars, this.errors),
      remainingMs,
      timeUp: this.timeUp,
    };
  }

  start(now = Date.now()) {
    if (this.startedAt == null) this.startedAt = now;
  }

  /** Reset run state for retry without recreating the engine. */
  reset() {
    this.promptIndex = 0;
    this.charIndex = 0;
    this.correctChars = 0;
    this.errors = 0;
    this.errorsThisPrompt = 0;
    this.startedAt = null;
    this.endedAt = null;
    this.finished = false;
    this.finishReason = null;
    this.errorFlashUntil = 0;
    this.advancePulse = 0;
    this.resolvePulse = 0;
    this.lastResolve = null;
    this.timeUp = false;
  }

  tick(now = Date.now()) {
    if (this.finished || this.startedAt == null) return this.getSnapshot(now);
    if (now - this.startedAt >= this.durationMs) {
      this.timeUp = true;
      this.finish("timer", now);
    }
    return this.getSnapshot(now);
  }

  private finish(reason: FinishReason, now = Date.now()) {
    if (this.finished) return;
    this.finished = true;
    this.finishReason = reason;
    this.endedAt = now;
    this.emit({ type: "finished", reason });
  }

  private resolveEncounter(now: number) {
    const completedIndex = this.promptIndex;
    const encounter = encounterForIndex(completedIndex);
    const success = this.errorsThisPrompt === 0;
    this.resolvePulse = now;
    this.lastResolve = { at: now, encounter, success };

    this.emit({
      type: "encounterResolved",
      encounter,
      success,
      promptIndex: completedIndex,
    });

    this.promptIndex += 1;
    this.charIndex = 0;
    this.errorsThisPrompt = 0;

    if (this.promptIndex >= this.prompts.length) {
      this.finish("content", now);
    }
  }

  handleKey(key: string, now = Date.now()): EngineSnapshot {
    if (this.finished) return this.getSnapshot(now);
    if (
      key === "Shift" ||
      key === "Control" ||
      key === "Alt" ||
      key === "Meta" ||
      key === "CapsLock" ||
      key === "Tab" ||
      key === "Escape"
    ) {
      return this.getSnapshot(now);
    }
    if (key.length !== 1) return this.getSnapshot(now);

    this.start(now);
    if (this.startedAt != null && now - this.startedAt >= this.durationMs) {
      this.timeUp = true;
      this.finish("timer", now);
      return this.getSnapshot(now);
    }

    const prompt = this.prompts[this.promptIndex] ?? "";
    const expected = prompt[this.charIndex];
    if (expected == null) return this.getSnapshot(now);

    if (key === expected) {
      this.correctChars += 1;
      this.charIndex += 1;
      this.advancePulse = now;

      if (this.charIndex >= prompt.length) {
        this.emit({ type: "correct", char: key, promptComplete: true });
        this.resolveEncounter(now);
        return this.getSnapshot(now);
      }

      this.emit({ type: "correct", char: key, promptComplete: false });
    } else {
      this.errors += 1;
      this.errorsThisPrompt += 1;
      this.errorFlashUntil = now + 300;
      this.emit({ type: "error", expected, got: key, errors: this.errors });
      if (this.errors >= this.maxErrors) {
        this.finish("errors", now);
      }
    }

    return this.getSnapshot(now);
  }
}
