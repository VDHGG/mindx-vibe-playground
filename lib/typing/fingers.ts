export type FingerId =
  | "left-pinky"
  | "left-ring"
  | "left-middle"
  | "left-index"
  | "right-index"
  | "right-middle"
  | "right-ring"
  | "right-pinky"
  | "thumb";

/** US QWERTY finger map for touch-typing guidance. */
const KEY_TO_FINGER: Record<string, FingerId> = {
  // left pinky
  "`": "left-pinky",
  "~": "left-pinky",
  "1": "left-pinky",
  "!": "left-pinky",
  q: "left-pinky",
  a: "left-pinky",
  z: "left-pinky",
  Q: "left-pinky",
  A: "left-pinky",
  Z: "left-pinky",
  // left ring
  "2": "left-ring",
  "@": "left-ring",
  w: "left-ring",
  s: "left-ring",
  x: "left-ring",
  W: "left-ring",
  S: "left-ring",
  X: "left-ring",
  // left middle
  "3": "left-middle",
  "#": "left-middle",
  e: "left-middle",
  d: "left-middle",
  c: "left-middle",
  E: "left-middle",
  D: "left-middle",
  C: "left-middle",
  // left index
  "4": "left-index",
  "$": "left-index",
  "5": "left-index",
  "%": "left-index",
  r: "left-index",
  t: "left-index",
  f: "left-index",
  g: "left-index",
  v: "left-index",
  b: "left-index",
  R: "left-index",
  T: "left-index",
  F: "left-index",
  G: "left-index",
  V: "left-index",
  B: "left-index",
  // right index
  "6": "right-index",
  "^": "right-index",
  "7": "right-index",
  "&": "right-index",
  y: "right-index",
  u: "right-index",
  h: "right-index",
  j: "right-index",
  n: "right-index",
  m: "right-index",
  Y: "right-index",
  U: "right-index",
  H: "right-index",
  J: "right-index",
  N: "right-index",
  M: "right-index",
  // right middle
  "8": "right-middle",
  "*": "right-middle",
  i: "right-middle",
  k: "right-middle",
  ",": "right-middle",
  "<": "right-middle",
  I: "right-middle",
  K: "right-middle",
  // right ring
  "9": "right-ring",
  "(": "right-ring",
  o: "right-ring",
  l: "right-ring",
  ".": "right-ring",
  ">": "right-ring",
  O: "right-ring",
  L: "right-ring",
  // right pinky
  "0": "right-pinky",
  ")": "right-pinky",
  "-": "right-pinky",
  _: "right-pinky",
  "=": "right-pinky",
  "+": "right-pinky",
  p: "right-pinky",
  "[": "right-pinky",
  "]": "right-pinky",
  "{": "right-pinky",
  "}": "right-pinky",
  "\\": "right-pinky",
  "|": "right-pinky",
  ";": "right-pinky",
  ":": "right-pinky",
  "'": "right-pinky",
  '"': "right-pinky",
  "/": "right-pinky",
  "?": "right-pinky",
  P: "right-pinky",
  // thumbs
  " ": "thumb",
};

export function fingerForKey(char: string): FingerId {
  return KEY_TO_FINGER[char] ?? "thumb";
}

export const FINGER_LABELS: Record<FingerId, string> = {
  "left-pinky": "L Pinky",
  "left-ring": "L Ring",
  "left-middle": "L Middle",
  "left-index": "L Index",
  "right-index": "R Index",
  "right-middle": "R Middle",
  "right-ring": "R Ring",
  "right-pinky": "R Pinky",
  thumb: "Thumb",
};

export const FINGER_ORDER: FingerId[] = [
  "left-pinky",
  "left-ring",
  "left-middle",
  "left-index",
  "thumb",
  "right-index",
  "right-middle",
  "right-ring",
  "right-pinky",
];
