# Content Expansion Workflow

Naruhodo is moving toward the Ogden-parity milestone of 850 live learning
entries. The live dataset is `data/words.json`; candidate files are source
material and must not be promoted blindly.

## Current State

- Live entries: 850
- Ogden-parity target: 850
- Remaining queue: `data/curation-queue.next-850.json` contains 0 ranked items

## Candidate Sources

- `data/word-candidates.wiktionary-jlpt-n3.json`
  - Source: <https://en.wiktionary.org/wiki/Appendix:JLPT/N3>
  - Raw import command:
    `npm run import-wiktionary-jlpt -- /tmp/jlpt-n3.raw N3 data/word-candidates.wiktionary-jlpt-n3.json`
- `data/word-candidates.wiktionary-jlpt-n2.json`
  - Source: <https://en.wiktionary.org/wiki/Appendix:JLPT/N2>
- `data/word-candidates.wiktionary-basic.json`
  - Source: <https://en.wiktionary.org/wiki/Appendix:1000_Japanese_basic_words>
- `data/word-candidates.wiktionary-frequency-2022.json`
  - Source: <https://en.wiktionary.org/wiki/Wiktionary:Frequency_lists/Japanese2022_10000>

Wiktionary content is CC BY-SA. Preserve attribution in any published derivative
content, and treat imported rows as curation candidates, not final product copy.

## Queue Build

Run:

```bash
npm run build-curation-queue
```

The queue builder dedupes against existing live `word` and `reading` values and
prioritizes sources in this order:

1. JLPT N3
2. JLPT N2
3. Wiktionary basic words
4. Wiktionary 2022 frequency list

## Promotion Rules

Before moving a queue item into `data/words.json`, author or verify:

- `type`
- `pos`
- `meaning_zh_tw`
- `meaning_zh_cn`
- `example.ja`
- `example.reading`
- `example.zh`
- at least one `synonyms` item with Traditional/Simplified glosses
- false-friend status and note

After promotion, run:

```bash
npm run validate:data
npm run typecheck
npm run build
```

## Draft Promotion

For bulk catalog completion, run:

```bash
npm run promote:queue-drafts -- 850
```

This promotes queue rows into schema-complete draft entries. The generated rows
use source-backed word/readings, compact Chinese glosses, safe meta examples,
and lexicon/neighbor-derived near-equivalents. Treat these as live learning
coverage that should continue to receive manual editorial passes, especially for
contextual examples and nuance-heavy synonyms.
