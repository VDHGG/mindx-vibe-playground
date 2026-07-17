const SENTENCES = [
  "Type with calm hands and steady rhythm.",
  "Keep your fingers on the home row keys.",
  "Accuracy matters more than raw speed.",
  "Look ahead while your hands keep moving.",
  "A short sentence builds lasting skill.",
  "Practice every day, even for ten minutes.",
  "Do not rush; let each letter land clean.",
  "Breathe, focus, and trust the pattern.",
  "The quick brown fox jumps over a lazy dog?",
  "Good habits form when you stay relaxed.",
  "Errors happen; keep going without panic.",
  "Your thumbs handle the space bar gently.",
  "Sit tall and keep wrists light and free.",
  "Today's goal is smooth, even keystrokes.",
  "Read the next word before you finish this.",
  "Small steps create strong typing memory.",
  "Dash runs farther when you type clearly.",
  "Welcome to Vibe Playground typing practice.",
  "MindX learners build skills by doing.",
  "Finish this line with careful attention.",
  "Can you keep a steady pace for ten minutes?",
  "Soft timers help you finish without stress.",
  "Punctuation counts: commas, periods, and more.",
  "It's useful to practice apostrophes too.",
  "Ask questions? Answer them with clean typing.",
  "Light rain falls on the quiet street.",
  "Bright stars shine above the dark tunnel.",
  "Deep water hides gentle blue currents.",
  "Open the window and feel the morning air.",
  "Friends meet after class to share ideas.",
  "A clear mind makes every lesson easier.",
  "Count your wins, not only your mistakes.",
  "Strong bases make faster runners later.",
  "Stay curious and keep your hands ready.",
  "This tunnel opens when the sentence ends.",
  "Words become music when timing is right.",
  "Press each key once; avoid heavy force.",
  "Home row: a s d f and j k l semicolon.",
  "You are improving with every completed line.",
  "Save energy for the final stretch ahead.",
];

function expand(list: string[], copies: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < copies; i++) {
    out.push(...list);
  }
  return out;
}

export const SENTENCE_PROMPTS: string[] = expand(SENTENCES, 2);
