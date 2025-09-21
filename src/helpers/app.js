// romanizeHangul.js

// Choseong (initial) map — basic RR-like mapping
const INITIAL = [
  "g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"
];
// Jungseong (vowel) map
const MEDIAL = [
  "a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo",
  "u","wo","we","wi","yu","eu","ui","i"
];
// Jongseong (final) map — common RR mapping for final consonants
const FINAL = [
  "", "k", "k", "ks", "n", "nj", "nh", "t",
  "l", "lg", "lm", "lb", "ls", "lt", "lp", "lh",
  "m", "p", "ps", "t", "t", "ng", "t", "t",
  "k", "t", "p", "t"
];

// Unicode Hangul syllable formula constants
const S_BASE = 0xAC00;
const L_COUNT = 19;
const V_COUNT = 21;
const T_COUNT = 28;
const N_COUNT = V_COUNT * T_COUNT; // 588

/**
 * romanizeHangul
 * Convert Hangul syllables in a string to a simple romanization.
 * Non-Hangul characters are preserved.
 *
 * @param {string} text - input string (may contain Korean)
 * @returns {string} romanized text
 */
export function romanizeHangul(text) {
  let out = "";

  for (const ch of text) {
    const code = ch.codePointAt(0);

    // Check if it's a precomposed Hangul syllable
    if (code >= 0xAC00 && code <= 0xD7A3) {
      const SIndex = code - S_BASE;
      const LIndex = Math.floor(SIndex / N_COUNT);            // initial index
      const VIndex = Math.floor((SIndex % N_COUNT) / T_COUNT); // vowel index
      const TIndex = SIndex % T_COUNT;                        // final index

      const initial = INITIAL[LIndex] ?? "";
      const medial = MEDIAL[VIndex] ?? "";
      const fin = FINAL[TIndex] ?? "";

      out += initial + medial + fin;
    } else {
      // not a precomposed Hangul syllable -> just append as-is
      out += ch;
    }
  }

  return out;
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
