/**
 * Build the next curation queue needed to take Naruhodo from its live dataset
 * toward the Ogden-parity 850-word milestone.
 *
 * The queue is deliberately separate from data/words.json: it is a ranked work
 * list for human/AI-assisted curation. Promotion into live data still requires
 * Chinese meanings, examples, false-friend review, and synonym authoring.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import type { Word } from '../lib/types';

const DEFAULT_OUT = 'data/curation-queue.next-850.json';
const TARGET_TOTAL = 850;

interface BasicCandidate {
  rank: number;
  word: string;
  reading: string;
  english_gloss: string;
  source_section: string;
  source_url: string;
  license_note: string;
}

interface JlptCandidate {
  rank: number;
  word: string;
  reading: string;
  english_gloss: string;
  source_level: string;
  source_frequency: number | null;
  source_url: string;
  license_note: string;
}

interface FrequencyCandidate {
  rank: number;
  occurrences: number;
  lemma: string;
  source_url: string;
  license_note: string;
}

interface QueueItem {
  queue_rank: number;
  suggested_freq_rank: number;
  word: string;
  reading: string | null;
  english_gloss: string | null;
  source_kind:
    | 'wiktionary-jlpt-n3'
    | 'wiktionary-jlpt-n2'
    | 'wiktionary-basic'
    | 'wiktionary-frequency-2022';
  source_rank: number;
  source_section: string | null;
  source_url: string;
  license_note: string;
  needed_fields: string[];
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(path), 'utf8')) as T;
}

function die(message: string): never {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function normalizeKey(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

function byJlptFrequency(a: JlptCandidate, b: JlptCandidate): number {
  const aFreq = a.source_frequency ?? Number.MAX_SAFE_INTEGER;
  const bFreq = b.source_frequency ?? Number.MAX_SAFE_INTEGER;
  return aFreq - bFreq || a.rank - b.rank;
}

function main(): void {
  const [
    wordsPath = 'data/words.json',
    n3Path = 'data/word-candidates.wiktionary-jlpt-n3.json',
    n2Path = 'data/word-candidates.wiktionary-jlpt-n2.json',
    basicPath = 'data/word-candidates.wiktionary-basic.json',
    frequencyPath = 'data/word-candidates.wiktionary-frequency-2022.json',
    out = DEFAULT_OUT,
  ] = process.argv.slice(2);

  const liveWords = readJson<Word[]>(wordsPath);
  const n3 = readJson<JlptCandidate[]>(n3Path);
  const n2 = readJson<JlptCandidate[]>(n2Path);
  const basic = readJson<BasicCandidate[]>(basicPath);
  const frequency = readJson<FrequencyCandidate[]>(frequencyPath);
  const needed = TARGET_TOTAL - liveWords.length;
  if (needed <= 0) {
    const outPath = resolve(out);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, '[]\n', 'utf8');

    console.log('— Naruhodo curation queue —');
    console.log(`live words: ${liveWords.length}`);
    console.log(`target:     ${TARGET_TOTAL}`);
    console.log('queued:     0');
    console.log(`out:        ${out}`);
    return;
  }

  const seen = new Set<string>();
  for (const word of liveWords) {
    seen.add(normalizeKey(word.word));
    seen.add(normalizeKey(word.reading));
    for (const synonym of word.synonyms) {
      seen.add(normalizeKey(synonym.word));
      if (synonym.reading) seen.add(normalizeKey(synonym.reading));
    }
  }

  const queue: QueueItem[] = [];
  const add = (item: Omit<QueueItem, 'queue_rank' | 'suggested_freq_rank'>) => {
    const key = normalizeKey(item.word);
    const readingKey = item.reading ? normalizeKey(item.reading) : null;
    if (!key || seen.has(key) || (readingKey !== null && seen.has(readingKey))) return;
    seen.add(key);
    if (readingKey) seen.add(readingKey);
    queue.push({
      queue_rank: queue.length + 1,
      suggested_freq_rank: liveWords.length + queue.length + 1,
      ...item,
    });
  };

  const addJlpt = (candidate: JlptCandidate) => {
    add({
      word: candidate.word,
      reading: candidate.reading,
      english_gloss: candidate.english_gloss,
      source_kind: `wiktionary-jlpt-${candidate.source_level.toLowerCase()}` as QueueItem['source_kind'],
      source_rank: candidate.source_frequency ?? candidate.rank,
      source_section: candidate.source_level,
      source_url: candidate.source_url,
      license_note: candidate.license_note,
      needed_fields: [
        'type',
        'pos',
        'meaning_zh_tw',
        'meaning_zh_cn',
        'example.ja',
        'example.reading',
        'example.zh',
        'synonyms',
        'false_friend_review',
      ],
    });
  };

  for (const candidate of [...n3.sort(byJlptFrequency), ...n2.sort(byJlptFrequency)]) {
    addJlpt(candidate);
    if (queue.length >= needed) break;
  }

  if (queue.length < needed) {
    for (const candidate of basic) {
      add({
        word: candidate.word,
        reading: candidate.reading,
        english_gloss: candidate.english_gloss,
        source_kind: 'wiktionary-basic',
        source_rank: candidate.rank,
        source_section: candidate.source_section,
        source_url: candidate.source_url,
        license_note: candidate.license_note,
        needed_fields: [
          'type',
          'pos',
          'meaning_zh_tw',
          'meaning_zh_cn',
          'example.ja',
          'example.reading',
          'example.zh',
          'synonyms',
          'false_friend_review',
        ],
      });
      if (queue.length >= needed) break;
    }
  }

  if (queue.length < needed) {
    for (const candidate of frequency) {
      add({
        word: candidate.lemma,
        reading: null,
        english_gloss: null,
        source_kind: 'wiktionary-frequency-2022',
        source_rank: candidate.rank,
        source_section: null,
        source_url: candidate.source_url,
        license_note: candidate.license_note,
        needed_fields: [
          'reading',
          'type',
          'pos',
          'meaning_zh_tw',
          'meaning_zh_cn',
          'example.ja',
          'example.reading',
          'example.zh',
          'synonyms',
          'false_friend_review',
        ],
      });
      if (queue.length >= needed) break;
    }
  }

  if (queue.length < needed) {
    die(`only built ${queue.length} queued candidates; ${needed} needed`);
  }

  const outPath = resolve(out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(queue, null, 2) + '\n', 'utf8');

  console.log('— Naruhodo curation queue —');
  console.log(`live words: ${liveWords.length}`);
  console.log(`target:     ${TARGET_TOTAL}`);
  console.log(`queued:     ${queue.length}`);
  console.log(`out:        ${out}`);
}

main();
