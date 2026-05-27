/**
 * Parse Wiktionary Japanese frequency-list raw wikitext into rank/lemma
 * candidates. This is source material for Naruhodo curation, not live word
 * data: readings, Chinese glosses, examples, false-friend notes, and synonyms
 * still need to be authored before promotion.
 *
 * Usage:
 *   curl -L "https://en.wiktionary.org/w/index.php?title=Wiktionary:Frequency_lists/Japanese2022_10000&action=raw" \
 *     > /tmp/wiktionary-ja2022-10000.raw
 *   npm run import-wiktionary-frequency -- /tmp/wiktionary-ja2022-10000.raw
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const SOURCE_URL =
  'https://en.wiktionary.org/wiki/Wiktionary:Frequency_lists/Japanese2022_10000';
const DEFAULT_OUT = 'data/word-candidates.wiktionary-frequency-2022.json';

interface FrequencyCandidate {
  rank: number;
  occurrences: number;
  lemma: string;
  source_url: string;
  license_note: string;
}

function die(message: string): never {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function parseArgs(argv: string[]): { input: string; out: string; limit: number } {
  const input = argv[0];
  if (!input || input === '-h' || input === '--help') {
    console.log(
      [
        'Usage: npm run import-wiktionary-frequency -- <raw-wikitext-file> [out.json] [limit]',
        '',
        `Default out: ${DEFAULT_OUT}`,
        'Default limit: all parsed rows',
      ].join('\n'),
    );
    process.exit(input ? 0 : 1);
  }
  const limitArg = argv[2];
  const limit = limitArg ? Number(limitArg) : Number.POSITIVE_INFINITY;
  if (!Number.isFinite(limit) && limitArg) die(`limit must be numeric, got ${limitArg}`);
  return { input, out: argv[1] ?? DEFAULT_OUT, limit };
}

function parseFrequency(raw: string, limit: number): FrequencyCandidate[] {
  const out: FrequencyCandidate[] = [];
  const rowRe = /\|(\d+)\|\|(\d+)\|\|\{\{l\/ja\|([^}|]+)(?:\|[^}]*)?\}\}\|\|/g;
  for (const match of raw.matchAll(rowRe)) {
    const rank = Number(match[1]);
    const occurrences = Number(match[2]);
    const lemma = match[3].trim();
    if (!lemma || !/[\u3040-\u30ff\u3400-\u9fff]/.test(lemma)) continue;
    out.push({
      rank,
      occurrences,
      lemma,
      source_url: SOURCE_URL,
      license_note:
        'Wiktionary frequency-list content is CC BY-SA; use as a curation candidate source and preserve attribution for derived published content.',
    });
    if (out.length >= limit) break;
  }
  return out;
}

function main(): void {
  const { input, out, limit } = parseArgs(process.argv.slice(2));
  let raw: string;
  try {
    raw = readFileSync(resolve(input), 'utf8');
  } catch (error) {
    die(`cannot read ${input}: ${(error as Error).message}`);
  }

  const candidates = parseFrequency(raw, limit);
  if (candidates.length === 0) die('no frequency rows parsed');

  const outPath = resolve(out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(candidates, null, 2) + '\n', 'utf8');

  console.log('— Wiktionary Japanese frequency import —');
  console.log(`candidates: ${candidates.length}`);
  console.log(`out:        ${out}`);
}

main();
