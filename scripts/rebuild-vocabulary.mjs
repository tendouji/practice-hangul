import { createReadStream } from "node:fs";
import { access, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createInterface } from "node:readline";
import path from "node:path";

const outputRoot = "src/assets/data";
const cacheRoot = process.env.SOURCE_CACHE_DIR || "source-cache";
const levelCount = 60;
const wordsPerLevel = 250;
const vocabularyCount = levelCount * wordsPerLevel;
const execFileAsync = promisify(execFile);
const sourceUrls = {
  frequency: "https://shiberu.app/data/frequency/ko-frequency-2026.tsv",
  frequencyReadme: "https://shiberu.app/data/frequency/ko-frequency-2026-README.txt",
  frequencyLicense: "https://shiberu.app/data/frequency/LICENSE.txt",
  dictionary: "https://kaikki.org/dictionary/Korean/kaikki.org-dictionary-Korean.jsonl",
  verbGlossary: "https://raw.githubusercontent.com/Tony-Lumen/korean-word-data/main/vocab.json",
  basicDictionary: "https://krdict.korean.go.kr/dicBatchDownload?seq=226",
};

const manualGlosses = {
  "뭐": "what",
  "뭔": "what; what kind of",
  "이건": "this is; this thing",
  "그걸": "that thing",
  "넌": "you (informal)",
  "얘기": "story; talk; discussion",
  "그건": "that is; that thing",
  "이걸": "this thing",
  "누군": "someone",
  "네이버": "Naver (South Korean internet company)",
  "문재인": "Moon Jae-in (South Korean politician)",
  "보유하다": "to possess; to retain",
  "누굴": "whom",
  "저건": "that over there is; that thing over there",
  "박근혜": "Park Geun-hye (South Korean politician)",
  "라이브": "live; live broadcast",
  "여부": "whether or not; presence or absence",
  "출시되다": "to be released; to be launched",
  "체결하다": "to conclude; to sign an agreement",
  "출시하다": "to release; to launch",
  "모바일": "mobile; mobile phone",
  "어딨다": "it is somewhere",
  "블랙": "black",
  "부탁드리다": "to ask a favor; to request",
  "역대": "of all time; successive generations",
  "더불어민주당": "Democratic Party of Korea",
  "대안": "alternative; solution",
  "시키": "to make or order someone do something",
  "이슈": "issue; topic",
  "김정은": "Kim Jong Un (North Korean leader)",
  "단독": "exclusive; alone",
  "그러게": "indeed; I told you so",
  "측정하다": "to measure",
  "대표이사": "chief executive officer; representative director",
  "예수님": "Jesus",
  "스다": "to be (dialectal variant)",
  "현대차": "Hyundai Motor",
  "자유한국당": "Liberty Korea Party (former political party)",
  "베스트": "best",
  "당사자": "the person concerned; a party to something",
  "갤럭시": "Galaxy (Samsung product line)",
  "통제하다": "to control; to regulate",
  "생성하다": "to create; to generate",
  "맘대로": "as one pleases; according to one's wishes",
  "대통령님": "Mr. or Madam President (honorific)",
  "스페셜": "special",
  "일대": "a neighborhood; area; roughly",
  "레드": "red",
  "무언": "somewhat; any",
  "아냐": "it is not; no",
  "경북": "Gyeongbuk (North Gyeongsang Province)",
  "제기되다": "to be raised as an issue",
  "이제야": "only now; finally",
  "명심하다": "to keep in mind; to remember carefully",
  "선발": "selection; selected person",
  "주도하다": "to lead; to take the initiative",
  "서울대": "Seoul National University",
  "그땐": "at that time",
  "경남": "Gyeongnam (South Gyeongsang Province)",
  "교육부": "Ministry of Education",
  "재단": "foundation; organization",
  "세월호": "Sewol ferry",
  "이명박": "Lee Myung-bak (South Korean politician)",
  "으": "uh; a sound of hesitation or pain",
  "전남": "South Jeolla Province",
  "땐": "at the time; then",
  "파워": "power",
  "생성": "creation; generation",
  "아니하다": "to not be; to deny",
  "효율적": "efficient",
  "국방부": "Ministry of National Defense",
  "일환": "part of; as a part of",
  "노무현": "Roh Moo-hyun (South Korean president)",
  "더이상": "any longer; any more",
  "하우스": "house",
  "의원님": "honorable member; assembly member (honorific)",
  "삼성전자": "Samsung Electronics",
};

const timePlaceWords = new Set([
  "지금", "오늘", "내일", "어제", "때", "이제", "전", "후", "밤", "아침",
  "저녁", "오후", "오전", "동안", "처음", "다음", "마지막", "지난", "언제",
  "시간", "년", "월", "일", "주", "주말", "분", "초", "하루", "날", "봄",
  "여름", "가을", "겨울", "시작", "끝", "위", "아래", "앞", "뒤", "옆",
  "안", "밖", "왼쪽", "오른쪽", "가운데", "여기", "거기", "저기", "어디",
  "나라", "한국", "서울", "부산", "북쪽", "남쪽", "동쪽", "서쪽", "집",
  "학교", "회사", "거리", "길", "곳", "지역", "도시", "세계",
]);

const conversationWords = new Set([
  "네", "예", "아니요", "아니", "아", "오", "어", "응", "그래", "좋아",
  "괜찮아", "괜찮아요", "안녕", "안녕하세요", "감사합니다", "고마워",
  "고마워요", "미안", "미안해", "미안해요", "죄송합니다", "잠깐", "제발",
  "어서", "야", "뭐야", "뭔가", "누가", "누구", "그러게", "그렇죠", "맞아",
  "맞아요", "알았어", "알겠습니다", "몰라", "몰라요", "좋아요", "어때",
  "어떻게", "왜", "여보세요", "알잖아", "그거", "이거", "그건", "이건",
]);

const bannedGlossPatterns = [
  /^(alternative|inflected|conjugated|contracted|dialectal|form of)\b/i,
  /^(hard|soft) variant of\b/i,
];

async function ensureFile(filename, url) {
  const target = path.join(cacheRoot, filename);
  try {
    await access(target);
  } catch {
    await mkdir(cacheRoot, { recursive: true });
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to download ${url}: ${response.status}`);
    await writeFile(target, Buffer.from(await response.arrayBuffer()));
  }
  return target;
}

function compact(value) {
  return value?.replace(/\s+/g, " ").trim();
}

function firstSense(entry) {
  for (const sense of entry.senses ?? []) {
    if (sense.form_of || sense.alt_of) continue;
    for (const gloss of sense.glosses ?? []) {
      const cleaned = compact(gloss);
      if (cleaned && !bannedGlossPatterns.some((pattern) => pattern.test(cleaned))) {
        const example = (sense.examples ?? []).find((item) => item.text && item.english);
        return {
          meaning: cleaned,
          example: example ? `"${example.text}"\n${example.english}` : null,
        };
      }
    }
  }
  return null;
}

function normalizePartOfSpeech(pos) {
  return ({
    adj: "adjective",
    adv: "adverb",
    conjunction: "adverb",
    counter: "noun",
    det: "essentials",
    intj: "essentials",
    name: "noun",
    num: "noun",
    particle: "essentials",
    phrase: "conversation-chunks",
    pron: "essentials",
    suffix: "essentials",
    verb: "verb",
  })[pos] ?? "noun";
}

function classify(word, pos) {
  if (conversationWords.has(word)) return "conversation-chunks";
  if (timePlaceWords.has(word)) return "time-date-place";
  const normalized = normalizePartOfSpeech(pos);
  if (normalized === "verb") return "verbs";
  if (normalized === "adjective") return "adjectives";
  if (normalized === "adverb") return "adverbs-connectors";
  if (normalized === "conversation-chunks") return normalized;
  if (normalized === "essentials") return "essentials";
  return "nouns";
}

function featureMap(features) {
  const result = {};
  const list = Array.isArray(features) ? features : [features];
  for (const feature of list) {
    if (feature?.att) result[feature.att] = feature.val;
  }
  return result;
}

function normalizeBasicDictionaryPartOfSpeech(pos) {
  return ({
    "감탄사": "essentials",
    "관형사": "essentials",
    "대명사": "essentials",
    "동사": "verb",
    "명사": "noun",
    "보조 형용사": "adjective",
    "보조 동사": "verb",
    "부사": "adverb",
    "수사": "noun",
    "의존 명사": "noun",
    "접사": "essentials",
    "조사": "essentials",
    "형용사": "adjective",
  })[pos] ?? pos;
}

async function readDictionary(target, wanted) {
  const result = new Map();
  const lines = createInterface({
    input: createReadStream(target),
    crlfDelay: Infinity,
  });

  for await (const line of lines) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (!wanted.has(entry.word) || result.has(entry.word)) continue;
    const sense = firstSense(entry);
    if (sense) result.set(entry.word, { ...sense, pos: entry.pos });
  }
  return result;
}

async function readBasicDictionary(wanted) {
  const compactFile = path.join(cacheRoot, "basic-korean-dictionary.json");
  try {
    const compact = JSON.parse(await readFile(compactFile, "utf8"));
    return new Map(Object.entries(compact));
  } catch {
    // Rebuild the compact glossary from the official archive when the cache is absent or stale.
  }

  const archive = await ensureFile("basic-korean-dictionary.zip", sourceUrls.basicDictionary);
  const extractionRoot = path.join(cacheRoot, "basic-korean-dictionary");
  await rm(extractionRoot, { force: true, recursive: true });
  await mkdir(extractionRoot, { recursive: true });
  await execFileAsync("unzip", ["-q", archive, "-d", extractionRoot]);

  const compact = {};
  const files = (await readdir(extractionRoot)).filter((file) => file.endsWith(".json"));
  for (const file of files) {
    const document = JSON.parse(await readFile(path.join(extractionRoot, file), "utf8"));
    const entries = document.LexicalResource.Lexicon.LexicalEntry ?? [];
    for (const entry of entries) {
      const word = entry.Lemma?.feat?.val;
      if (!wanted.has(word) || compact[word]) continue;

      const metadata = featureMap(entry.feat);
      const senses = Array.isArray(entry.Sense) ? entry.Sense : [entry.Sense];
      for (const sense of senses) {
        const equivalents = Array.isArray(sense?.Equivalent)
          ? sense.Equivalent
          : [sense?.Equivalent];
        for (const equivalent of equivalents) {
          const fields = featureMap(equivalent?.feat);
          if (fields.language !== "영어" || !fields.lemma) continue;
          compact[word] = {
            meaning: fields.lemma,
            example: null,
            pos: normalizeBasicDictionaryPartOfSpeech(metadata.partOfSpeech),
          };
          break;
        }
        if (compact[word]) break;
      }
    }
  }
  await writeFile(compactFile, `${JSON.stringify(compact, null, 2)}\n`);
  await rm(extractionRoot, { force: true, recursive: true });
  return new Map(Object.entries(compact));
}

const frequencyFile = await ensureFile("ko-frequency-2026.tsv", sourceUrls.frequency);
const dictionaryFile = await ensureFile(
  "kaikki.org-dictionary-Korean.jsonl",
  sourceUrls.dictionary,
);
const verbGlossaryFile = await ensureFile("korean-word-data.json", sourceUrls.verbGlossary);

const frequencyLines = (await readFile(frequencyFile, "utf8")).trim().split("\n");
const frequencyEntries = frequencyLines.slice(1, vocabularyCount + 1).map((line) => {
  const [rank, word, perMillion] = line.split("\t");
  return { rank: Number(rank), word, perMillion: Number(perMillion) };
});
const wanted = new Set(frequencyEntries.map((entry) => entry.word));
const dictionary = await readDictionary(dictionaryFile, wanted);
const basicDictionary = await readBasicDictionary(wanted);

const verbGlossary = JSON.parse(await readFile(verbGlossaryFile, "utf8"));
const fallbackDictionary = new Map();
for (const entry of verbGlossary) {
  if (!fallbackDictionary.has(entry.lemma)) {
    fallbackDictionary.set(entry.lemma, {
      meaning: entry.meaning,
      example: null,
      pos: entry.pos,
    });
  }
}

const vocabulary = frequencyEntries.map((entry) => {
  const definition = dictionary.get(entry.word)
    ?? basicDictionary.get(entry.word)
    ?? fallbackDictionary.get(entry.word)
    ?? {
      meaning: manualGlosses[entry.word] ?? "English definition unavailable in the sourced dictionaries.",
      example: null,
      pos: entry.word.endsWith("하다") ? "verb" : undefined,
    };
  if (!definition?.meaning) throw new Error(`No English gloss for rank ${entry.rank}: ${entry.word}`);
  return {
    id: entry.rank,
    word: entry.word,
    meaning: definition.meaning,
    example: definition.example,
    category: classify(entry.word, definition.pos),
    frequencyRank: entry.rank,
    perMillion: entry.perMillion,
  };
});

if (vocabulary.length !== vocabularyCount) {
  throw new Error(`Expected ${vocabularyCount} words, got ${vocabulary.length}`);
}
if (new Set(vocabulary.map((entry) => entry.word)).size !== vocabularyCount) {
  throw new Error("The generated vocabulary contains duplicate lemmas");
}

const activeFiles = await readdir(outputRoot);
await Promise.all(activeFiles
  .filter((file) => /^common-\d{2}\.json$/.test(file))
  .map((file) => rm(path.join(outputRoot, file), { force: true })));

for (let levelIndex = 0; levelIndex < levelCount; levelIndex += 1) {
  const levelNumber = String(levelIndex + 1).padStart(2, "0");
  const start = levelIndex * wordsPerLevel;
  await writeFile(
    path.join(outputRoot, `common-${levelNumber}.json`),
    `${JSON.stringify(vocabulary.slice(start, start + wordsPerLevel), null, 2)}\n`,
  );
}

const imports = Array.from({ length: levelCount }, (_, index) => {
  const levelNumber = String(index + 1).padStart(2, "0");
  return `import * as Common${levelNumber}Src from "../assets/data/common-${levelNumber}.json";`;
}).join("\n");
const levelEntries = Array.from({ length: levelCount }, (_, index) => {
  const levelNumber = String(index + 1).padStart(2, "0");
  const start = index * wordsPerLevel + 1;
  const end = start + wordsPerLevel - 1;
  return `  "common-${levelNumber}": {\n    src: Common${levelNumber}Src,\n    startIndex: ${start},\n    endIndex: ${end},\n  },`;
}).join("\n");

await writeFile(
  "src/config/levels.js",
  `${imports}\n\nexport const defaultLevel = "common-01";\n\nexport const levelBreakDownList = {\n${levelEntries}\n};\n`,
);

const readme = await ensureFile(
  "ko-frequency-2026-README.txt",
  sourceUrls.frequencyReadme,
);
const license = await ensureFile("ko-frequency-LICENSE.txt", sourceUrls.frequencyLicense);
await mkdir("third-party-notices", { recursive: true });
await writeFile("third-party-notices/ko-frequency-2026-README.txt", await readFile(readme));
await writeFile("third-party-notices/ko-frequency-2026-LICENSE.txt", await readFile(license));

await writeFile(path.join(outputRoot, "SOURCES.md"), `# Korean vocabulary sources

## Frequency ranking

The active words are ranks 1–15,000 from:

**Shiberu Korean Word Frequency List 2026 by Shiberu**

https://shiberu.app/korean-frequency-list

Licensed under CC BY 4.0. The original README and licence are retained in
\`third-party-notices/ko-frequency-2026-README.txt\` and
\`third-party-notices/ko-frequency-2026-LICENSE.txt\`.

Ranks 1–15,000 cover 92.845% of the frequency mass in the complete Shiberu
80,000-entry list.

## English definitions and examples

English definitions and examples are adapted from English Wiktionary through
Kaikki's structured Korean dataset:

https://kaikki.org/dictionary/Korean/index.html

Wiktionary content is licensed under CC BY-SA 4.0. The Kaikki extraction is
based on the English Wiktionary dump dated 2026-10-01 and was retrieved for
this generated dataset on 2026-12-31.

When an entry is not present there, a short verb/adjective gloss is taken from
Tony Lumen's \`korean-word-data\`:

https://github.com/Tony-Lumen/korean-word-data

That adapted glossary is licensed under CC BY-SA 4.0 and documents its source
dictionary and modifications in its README.

English equivalents are also taken from the National Institute of Korean
Language's Basic Korean Dictionary:

https://krdict.korean.go.kr/download/downloadPopup

The Basic Korean Dictionary download is licensed under CC BY-SA 2.0 KR.

The remaining proper names, contractions, and newly uncovered forms have
short English descriptions authored for this project. See \`manualGlosses\`
in \`scripts/rebuild-vocabulary.mjs\`. If no sourced or authored gloss is
available, the entry is explicitly marked as unavailable rather than left
blank.

## Modifications

- Restricted the Shiberu list to its first 15,000 ranks.
- Preserved each Shiberu lemma, rank, and per-million frequency.
- Added English glosses, optional bilingual examples, and seven learner
  categories.
- Split the result into 60 files of 250 entries each.
`);

console.log(`Generated ${vocabularyCount} Shiberu-ranked entries across ${levelCount} levels.`);
