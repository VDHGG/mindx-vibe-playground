/** Home-row focused letter drills — sized for ~10 min at ~20 WPM. */

const HOME = ["a", "s", "d", "f", "j", "k", "l", ";"];

function pairs(chars: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < chars.length; i++) {
    for (let j = 0; j < chars.length; j++) {
      out.push(chars[i] + chars[j]);
    }
  }
  return out;
}

function repeats(chars: string[], n: number): string[] {
  return chars.map((c) => c.repeat(n));
}

function clusters(): string[] {
  return [
    "asdf",
    "jkl;",
    "asdfjkl;",
    "fdsa",
    ";lkj",
    "as",
    "df",
    "jk",
    "l;",
    "aj",
    "sk",
    "dl",
    "f;",
    "fj",
    "dk",
    "sl",
    "a;",
    "asdf asdf",
    "jkl; jkl;",
    "asdf jkl;",
    "fj fj fj",
    "dk dk dk",
    "sl sl sl",
    "a; a; a;",
    "ff jj ff jj",
    "dd kk dd kk",
    "ss ll ss ll",
    "aa ;; aa ;;",
    "fad fad fad",
    "jak jak jak",
    "lass lass",
    "fall fall",
    "salad salad",
    "flask flask",
    "ask ask ask",
    "dad dad dad",
    "all all all",
    "add add add",
  ];
}

function expandForDuration(base: string[], copies: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < copies; i++) {
    out.push(...base);
  }
  return out;
}

const BASE = [
  ...repeats(HOME, 4),
  ...pairs(["a", "s", "d", "f"]),
  ...pairs(["j", "k", "l", ";"]),
  ...clusters(),
  ...HOME,
  "asdfjkl;asdfjkl;",
  "aaa sss ddd fff",
  "jjj kkk lll ;;;",
  "as as df df jk jk l; l;",
  "asdf fdsa jkl; ;lkj",
];

/** Enough prompts for a 2-minute beginner session. */
export const LETTER_PROMPTS: string[] = expandForDuration(BASE, 2);
