export type StageId = "ground" | "deep" | "tunnel" | "drill";

export type StageMeta = {
  id: StageId;
  title: string;
  subtitle: string;
  level: string;
  blurb: string;
  promptKind: "letters" | "words" | "sentences" | "drills";
  durationMs: number;
};

export const STAGE_DURATION_MS = 2 * 60 * 1000;
/** Typing errors = ship hull. At maxErrors the ship is destroyed. */
export const MAX_ERRORS = 10;

export const STAGES: StageMeta[] = [
  {
    id: "ground",
    title: "Orbit Letters",
    subtitle: "Beginner · Letters",
    level: "01",
    blurb: "Space runway. Type clean to blast aliens — each typo costs 1 ERR (ship HP).",
    promptKind: "letters",
    durationMs: STAGE_DURATION_MS,
  },
  {
    id: "deep",
    title: "Nebula Words",
    subtitle: "Intermediate · Words",
    level: "02",
    blurb: "Word-length dogfights in the nebula. Clear prompts, clear the sector.",
    promptKind: "words",
    durationMs: STAGE_DURATION_MS,
  },
  {
    id: "tunnel",
    title: "Void Sentences",
    subtitle: "Advanced · Sentences",
    level: "03",
    blurb: "Long-form combat through the void. Asteroids and raiders await.",
    promptKind: "sentences",
    durationMs: STAGE_DURATION_MS,
  },
  {
    id: "drill",
    title: "Drill Sector",
    subtitle: "Practice · Focus",
    level: "04",
    blurb: "Precision drills among debris fields. Perfect prompts = perfect shots.",
    promptKind: "drills",
    durationMs: STAGE_DURATION_MS,
  },
];

export function getStage(id: string): StageMeta | undefined {
  return STAGES.find((s) => s.id === id);
}

export function isStageId(id: string): id is StageId {
  return STAGES.some((s) => s.id === id);
}
