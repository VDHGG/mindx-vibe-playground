import type { FinishReason } from "@/lib/typing/engine";
import type { StageId } from "@/lib/typing/stages";

export type StageHighScore = {
  /** Ranking points: WPM weighted by accuracy. */
  score: number;
  wpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  elapsedMs: number;
  finishReason: FinishReason;
  updatedAt: string;
};

export type HighScores = Partial<Record<StageId, StageHighScore>>;

export type PublicUser = {
  username: string;
  highScores: HighScores;
};

export type RunResultInput = {
  stageId: string;
  wpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  elapsedMs: number;
  finishReason: FinishReason;
};
