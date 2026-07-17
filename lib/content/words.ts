const WORDS = [
  "the", "and", "for", "are", "but", "not", "you", "all", "can", "had",
  "her", "was", "one", "our", "out", "day", "get", "has", "him", "his",
  "how", "man", "new", "now", "old", "see", "two", "way", "who", "boy",
  "did", "its", "let", "put", "say", "she", "too", "use", "dad", "mom",
  "time", "year", "work", "make", "like", "long", "look", "many", "some",
  "them", "than", "then", "come", "could", "would", "other", "about",
  "which", "their", "there", "these", "thing", "think", "water", "after",
  "first", "place", "where", "again", "great", "small", "every", "found",
  "still", "between", "should", "because", "through", "before", "people",
  "change", "number", "follow", "around", "another", "important", "different",
  "computer", "keyboard", "practice", "typing", "lesson", "student", "teacher",
  "school", "friend", "family", "morning", "evening", "window", "garden",
  "orange", "yellow", "purple", "simple", "quick", "brown", "jumps", "over",
  "lazy", "dog", "fox", "runs", "fast", "slow", "happy", "bright", "cloud",
  "river", "ocean", "forest", "mountain", "city", "street", "market", "music",
  "dance", "sing", "write", "read", "learn", "study", "focus", "energy",
  "motion", "speed", "accuracy", "finger", "home", "row", "space", "shift",
  "enter", "clear", "ready", "start", "finish", "score", "level", "stage",
  "vibe", "play", "ground", "dash", "deep", "words", "tunnel", "drill",
  "mind", "next", "build", "create", "design", "system", "memory", "logic",
  "value", "result", "input", "output", "signal", "pattern", "rhythm",
];

function expand(list: string[], copies: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < copies; i++) {
    out.push(...list);
  }
  return out;
}

export const WORD_PROMPTS: string[] = expand(WORDS, 3);
