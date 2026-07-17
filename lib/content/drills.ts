const PATTERNS = [
  "asdf jkl;",
  "qwer uiop",
  "zxcv bnm,",
  "aaaa jjjj",
  "ssss kkkk",
  "dddd llll",
  "ffff ;;;;",
  "aqaz swsx",
  "dedc frfv",
  "jujm kik,",
  "lol. ;p;/",
  "the the the",
  "and and and",
  "for for for",
  "to to to to",
  "in in in in",
  "aa ss dd ff",
  "jj kk ll ;;",
  "qa ws ed rf",
  "uj ik ol p;",
  "za xs cd vf",
  "mj nk ,l ./",
  "fgf jhj fgf jhj",
  "ded kik ded kik",
  "sws lol sws lol",
  "aqa ;p; aqa ;p;",
  "ttt yyy ttt yyy",
  "ggg hhh ggg hhh",
  "bbb nnn bbb nnn",
  "vvv mmm vvv mmm",
  "ccc ,,, ccc ,,,",
  "xxx ... xxx ...",
  "zzz /// zzz ///",
  "shift not needed here",
  "space bar space bar",
  "mix: ask; fall; glass",
  "drill drill drill",
  "focus focus focus",
  "speed comes after form",
  "repeat until smooth",
  "left hand right hand",
  "index fingers together",
  "pinky reaches far keys",
  "ring finger stays calm",
  "middle finger leads",
  "thumbs only for space",
  "qaz wsx edc rfv",
  "tgb yhn ujm ik,",
  "ol. p;/ qaz wsx",
  "full row practice now",
];

function expand(list: string[], copies: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < copies; i++) {
    out.push(...list);
  }
  return out;
}

export const DRILL_PROMPTS: string[] = expand(PATTERNS, 3);
