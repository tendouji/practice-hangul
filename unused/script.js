// Define the initial consonants, vowels, and final consonants in Hangul
const initialConsonants = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const vowels = ["ㅏ", "ㅑ", "ㅓ", "ㅕ", "ㅗ", "ㅛ", "ㅜ", "ㅠ", "ㅡ", "ㅣ", "ㅐ", "ㅔ", "ㅒ", "ㅖ"];
const finalConsonants = ["", "ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

// Revised Romanization rules
const romanization = {
  "ㄱ": { initial: "g", final: "k" }, "ㄴ": { initial: "n", final: "n" },
  "ㄷ": { initial: "d", final: "t" }, "ㄹ": { initial: "r", final: "l" },
  "ㅁ": { initial: "m", final: "m" }, "ㅂ": { initial: "b", final: "p" },
  "ㅅ": { initial: "s", final: "t" }, "ㅇ": { initial: "", final: "ng" },
  "ㅈ": { initial: "j", final: "t" }, "ㅊ": { initial: "ch", final: "t" },
  "ㅋ": { initial: "k", final: "k" }, "ㅌ": { initial: "t", final: "t" },
  "ㅍ": { initial: "p", final: "p" }, "ㅎ": { initial: "h", final: "t" },
  "ㅏ": "a", "ㅑ": "ya", "ㅓ": "eo", "ㅕ": "yeo", "ㅗ": "o", "ㅛ": "yo",
  "ㅜ": "u", "ㅠ": "yu", "ㅡ": "eu", "ㅣ": "i", "ㅐ": "ae", "ㅔ": "e",
  "ㅒ": "yae", "ㅖ": "ye"
};

// Unicode offset for Hangul syllable block
const HANGUL_BASE = 0xAC00;
const INITIAL_OFFSET = 21 * 28;
const VOWEL_OFFSET = 28;

// Function to generate Hangul characters with romanization based on Revised Romanization
function generateHangulSyllables() {
  const syllables = [];

  initialConsonants.forEach((initial, initialIndex) => {
    vowels.forEach((vowel, vowelIndex) => {
      finalConsonants.forEach((final, finalIndex) => {
        const codePoint = HANGUL_BASE + initialIndex * INITIAL_OFFSET + vowelIndex * VOWEL_OFFSET + finalIndex;
        const syllable = String.fromCharCode(codePoint);

        // Get romanized forms based on position
        const initialRoman = romanization[initial]?.initial || "";
        const vowelRoman = romanization[vowel] || "";
        const finalRoman = romanization[final]?.final || "";

        // Combine for full romanized syllable
        const romanized = initialRoman + vowelRoman + finalRoman;
        syllables.push({ syllable, romanized });
      });
    });
  });

  return syllables;
}

// Generate and print Hangul syllables with romanization
const hangulSyllables = generateHangulSyllables();
hangulSyllables.forEach(({ syllable, romanized }) => {
  console.log(`Hangul: ${syllable}, Romanized: ${romanized}`);
});