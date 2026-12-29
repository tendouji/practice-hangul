// romanizeHangul.js

const S_BASE = 0xac00;
const L_COUNT = 19;
const V_COUNT = 21;
const T_COUNT = 28;
const N_COUNT = V_COUNT * T_COUNT;

const L_JAMO = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const T_JAMO = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ",
  "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const VOWEL_RR = [
  "a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae",
  "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i",
];

const ONSET_RR = {
  "ㄱ": "g", "ㄲ": "kk", "ㄴ": "n", "ㄷ": "d", "ㄸ": "tt", "ㄹ": "r",
  "ㅁ": "m", "ㅂ": "b", "ㅃ": "pp", "ㅅ": "s", "ㅆ": "ss", "ㅇ": "",
  "ㅈ": "j", "ㅉ": "jj", "ㅊ": "ch", "ㅋ": "k", "ㅌ": "t", "ㅍ": "p", "ㅎ": "h",
};

const CODA_RR = {
  "": "",
  "ㄱ": "k", "ㄲ": "k", "ㄳ": "k", "ㅋ": "k", "ㄺ": "k",
  "ㄴ": "n", "ㄵ": "n", "ㄶ": "n",
  "ㄷ": "t", "ㅅ": "t", "ㅆ": "t", "ㅈ": "t", "ㅊ": "t", "ㅌ": "t", "ㅎ": "t",
  "ㄹ": "l", "ㄼ": "l", "ㄽ": "l", "ㄾ": "l", "ㅀ": "l",
  "ㅁ": "m", "ㄻ": "m",
  "ㅂ": "p", "ㅄ": "p", "ㄿ": "p",
  "ㅇ": "ng",
};

const SPLIT_BATCHIM = {
  "ㄳ": ["ㄱ", "ㅅ"],
  "ㄵ": ["ㄴ", "ㅈ"],
  "ㄶ": ["ㄴ", "ㅎ"],
  "ㄺ": ["ㄹ", "ㄱ"],
  "ㄻ": ["ㄹ", "ㅁ"],
  "ㄼ": ["ㄹ", "ㅂ"],
  "ㄽ": ["ㄹ", "ㅅ"],
  "ㄾ": ["ㄹ", "ㅌ"],
  "ㄿ": ["ㄹ", "ㅍ"],
  "ㅀ": ["ㄹ", "ㅎ"],
  "ㅄ": ["ㅂ", "ㅅ"],
};

const ASPIRATE_FROM_H = {
  "ㄱ": "ㅋ",
  "ㄷ": "ㅌ",
  "ㅈ": "ㅊ",
  "ㅅ": "ㅆ",
};

const TENSE_AFTER_CODA = {
  "ㄱ": "ㄲ",
  "ㄷ": "ㄸ",
  "ㅂ": "ㅃ",
  "ㅅ": "ㅆ",
  "ㅈ": "ㅉ",
};

function isHangulSyllable(codePoint) {
  return codePoint >= 0xac00 && codePoint <= 0xd7a3;
}

function decomposeSyllable(ch) {
  const code = ch.codePointAt(0);
  const sIndex = code - S_BASE;
  const lIndex = Math.floor(sIndex / N_COUNT);
  const vIndex = Math.floor((sIndex % N_COUNT) / T_COUNT);
  const tIndex = sIndex % T_COUNT;

  return {
    type: "hangul",
    char: ch,
    onset: L_JAMO[lIndex],
    vowelIndex: vIndex,
    coda: T_JAMO[tIndex],
  };
}

function splitCoda(coda) {
  return SPLIT_BATCHIM[coda] ?? [coda];
}

function isVelarCoda(coda) {
  return coda === "ㄱ" || coda === "ㄲ" || coda === "ㅋ" || coda === "ㄳ" || coda === "ㄺ";
}

function isAlveolarCoda(coda) {
  return coda === "ㄷ" || coda === "ㅅ" || coda === "ㅆ" || coda === "ㅈ" || coda === "ㅊ" || coda === "ㅌ" || coda === "ㅎ";
}

function isBilabialCoda(coda) {
  return coda === "ㅂ" || coda === "ㅄ" || coda === "ㄿ";
}

function hasObstruentCoda(coda) {
  return isVelarCoda(coda) || isAlveolarCoda(coda) || isBilabialCoda(coda);
}

function applyPairRules(curr, next) {
  if (!curr || !next || curr.type !== "hangul" || next.type !== "hangul") return;

  // Palatalization: ㄷ/ㅌ + 이 -> ji/chi
  if (next.onset === "ㅇ" && next.vowelIndex === 20) {
    if (curr.coda === "ㄷ") {
      curr.coda = "";
      next.onset = "ㅈ";
      return;
    }
    if (curr.coda === "ㅌ") {
      curr.coda = "";
      next.onset = "ㅊ";
      return;
    }
  }

  // ㅎ-based aspiration
  if (curr.coda === "ㅎ" && ASPIRATE_FROM_H[next.onset]) {
    curr.coda = "";
    next.onset = ASPIRATE_FROM_H[next.onset];
    return;
  }
  if (curr.coda === "ㄶ" && ASPIRATE_FROM_H[next.onset]) {
    curr.coda = "ㄴ";
    next.onset = ASPIRATE_FROM_H[next.onset];
    return;
  }
  if (curr.coda === "ㅀ" && ASPIRATE_FROM_H[next.onset]) {
    curr.coda = "ㄹ";
    next.onset = ASPIRATE_FROM_H[next.onset];
    return;
  }

  // Liaison to vowel-initial syllable (except ㅇ coda)
  if (next.onset === "ㅇ" && curr.coda && curr.coda !== "ㅇ") {
    const split = splitCoda(curr.coda);
    if (split.length === 2) {
      curr.coda = split[0];
      next.onset = split[1];
    } else {
      curr.coda = "";
      next.onset = split[0];
    }
    return;
  }

  // Nasal assimilation
  if (next.onset === "ㄴ" || next.onset === "ㅁ") {
    if (isVelarCoda(curr.coda)) {
      curr.coda = "ㅇ";
    } else if (isAlveolarCoda(curr.coda)) {
      curr.coda = "ㄴ";
    } else if (isBilabialCoda(curr.coda)) {
      curr.coda = "ㅁ";
    }
  }

  // Liquid assimilation (ㄴ/ㄹ)
  if (curr.coda === "ㄴ" && next.onset === "ㄹ") {
    curr.coda = "ㄹ";
    next.onset = "ㄹ";
    return;
  }
  if (curr.coda === "ㄹ" && next.onset === "ㄴ") {
    next.onset = "ㄹ";
    return;
  }

  // Tensification after obstruent coda
  if (hasObstruentCoda(curr.coda) && TENSE_AFTER_CODA[next.onset]) {
    next.onset = TENSE_AFTER_CODA[next.onset];
  }
}

function romanizeToken(token) {
  if (token.type !== "hangul") return token.char;
  const onset = ONSET_RR[token.onset] ?? "";
  const vowel = VOWEL_RR[token.vowelIndex] ?? "";
  const coda = CODA_RR[token.coda] ?? "";
  return `${onset}${vowel}${coda}`;
}

/**
 * romanizeHangul
 * Converts Hangul text to a pronunciation-aware romanization.
 * It applies common cross-syllable sound-change rules used in everyday speech.
 *
 * @param {string} text - input string (may contain Korean)
 * @returns {string}
 */
export function romanizeHangul(text) {
  if (!text) return "";

  const tokens = [];

  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (isHangulSyllable(code)) {
      tokens.push(decomposeSyllable(ch));
    } else {
      tokens.push({ type: "other", char: ch });
    }
  }

  for (let i = 0; i < tokens.length - 1; i++) {
    applyPairRules(tokens[i], tokens[i + 1]);
  }

  return tokens.map(romanizeToken).join("");
}

export function properLevelName(level) {
  const classMap = {
    "topik1-01": "topik1-1",
    "topik1-02": "topik1-1",
    "topik1-03": "topik1-1",
    "topik1-04": "topik1-1",
    "topik1-05": "topik1-1",
    "topik1-06": "topik1-1",
    "topik1-07": "topik1-2",
    "topik1-08": "topik1-2",
    "topik1-09": "topik1-2",
    "topik1-10": "topik1-2",
    "topik1-11": "topik1-2",
    "topik1-12": "topik1-2",
    "topik2-01": "topik2-1",
    "topik2-02": "topik2-1",
    "topik2-03": "topik2-1",
    "topik2-04": "topik2-1",
    "topik2-05": "topik2-1",
    "topik2-06": "topik2-1",
    "topik2-07": "topik2-2",
    "topik2-08": "topik2-2",
    "topik2-09": "topik2-2",
    "topik2-10": "topik2-2",
    "topik2-11": "topik2-2",
    "topik2-12": "topik2-2",
    "topik2-13": "topik2-2",
    "topik2-14": "topik2-3",
    "topik2-15": "topik2-3",
    "topik2-16": "topik2-3",
    "topik2-17": "topik2-3",
    "topik2-18": "topik2-3",
    "topik2-19": "topik2-3",
    "topik2-20": "topik2-4",
    "topik2-21": "topik2-4",
    "topik2-22": "topik2-4",
    "topik2-23": "topik2-4",
    "topik2-24": "topik2-4",
    "topik2-25": "topik2-4",
  };
  return classMap[level];
}
