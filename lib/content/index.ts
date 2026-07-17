import type { StageId } from "@/lib/typing/stages";
import { LETTER_PROMPTS } from "@/lib/content/letters";
import { WORD_PROMPTS } from "@/lib/content/words";
import { SENTENCE_PROMPTS } from "@/lib/content/sentences";
import { DRILL_PROMPTS } from "@/lib/content/drills";

export function promptsForStage(stage: StageId): string[] {
  switch (stage) {
    case "ground":
      return LETTER_PROMPTS;
    case "deep":
      return WORD_PROMPTS;
    case "tunnel":
      return SENTENCE_PROMPTS;
    case "drill":
      return DRILL_PROMPTS;
  }
}
