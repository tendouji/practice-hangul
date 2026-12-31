# Korean vocabulary sources

## Frequency ranking

The active words are ranks 1–15,000 from:

**Shiberu Korean Word Frequency List 2026 by Shiberu**

https://shiberu.app/korean-frequency-list

Licensed under CC BY 4.0. The original README and licence are retained in
`third-party-notices/ko-frequency-2026-README.txt` and
`third-party-notices/ko-frequency-2026-LICENSE.txt`.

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
Tony Lumen's `korean-word-data`:

https://github.com/Tony-Lumen/korean-word-data

That adapted glossary is licensed under CC BY-SA 4.0 and documents its source
dictionary and modifications in its README.

English equivalents are also taken from the National Institute of Korean
Language's Basic Korean Dictionary:

https://krdict.korean.go.kr/download/downloadPopup

The Basic Korean Dictionary download is licensed under CC BY-SA 2.0 KR.

The remaining proper names, contractions, and newly uncovered forms have
short English descriptions authored for this project. See `manualGlosses`
in `scripts/rebuild-vocabulary.mjs`. If no sourced or authored gloss is
available, the entry is explicitly marked as unavailable rather than left
blank.

## Modifications

- Restricted the Shiberu list to its first 15,000 ranks.
- Preserved each Shiberu lemma, rank, and per-million frequency.
- Added English glosses, optional bilingual examples, and seven learner
  categories.
- Split the result into 60 files of 250 entries each.
