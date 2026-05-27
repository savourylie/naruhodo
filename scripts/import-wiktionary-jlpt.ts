/**
 * Parse Wiktionary JLPT appendix raw wikitext into curation candidates.
 *
 * Usage:
 *   curl -L "https://en.wiktionary.org/w/index.php?title=Appendix:JLPT/N3&action=raw" > /tmp/jlpt-n3.raw
 *   npm run import-wiktionary-jlpt -- /tmp/jlpt-n3.raw N3 data/word-candidates.wiktionary-jlpt-n3.json
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const DEFAULT_OUT_DIR = 'data';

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

function die(message: string): never {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function parseArgs(argv: string[]): { input: string; level: string; out: string } {
  const [input, levelArg, outArg] = argv;
  if (!input || !levelArg || input === '-h' || input === '--help') {
    console.log(
      [
        'Usage: npm run import-wiktionary-jlpt -- <raw-wikitext-file> <N5|N4|N3|N2|N1> [out.json]',
        '',
        'Example: npm run import-wiktionary-jlpt -- /tmp/jlpt-n3.raw N3',
      ].join('\n'),
    );
    process.exit(input ? 0 : 1);
  }
  const level = levelArg.toUpperCase();
  if (!/^N[1-5]$/.test(level)) die(`invalid JLPT level: ${levelArg}`);
  const out =
    outArg ?? `${DEFAULT_OUT_DIR}/word-candidates.wiktionary-jlpt-${level.toLowerCase()}.json`;
  return { input, level, out };
}

function cleanText(text: string): string {
  return text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\[\[|\]\]/g, '')
    .replace(/''/g, '')
    .replace(/\[[0-9]+\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstJapaneseTemplate(cell: string): string | null {
  const match = cell.match(/\{\{l\|ja\|([^}|]+)(?:\|[^}]*)?\}\}/);
  return match ? cleanText(match[1]) : null;
}

function parseJlpt(raw: string, level: string): JlptCandidate[] {
  const sourceUrl = `https://en.wiktionary.org/wiki/Appendix:JLPT/${level}`;
  const out: JlptCandidate[] = [];
  const seen = new Set<string>();

  for (const line of raw.split(/\r?\n/)) {
    if (!line.startsWith('|') || !line.includes('||')) continue;
    const cells = line.slice(1).split('||').map((cell) => cell.trim());
    if (cells.length < 4) continue;

    const kanji = firstJapaneseTemplate(cells[0]);
    const reading = firstJapaneseTemplate(cells[1]);
    const meaning = cleanText(cells[2]);
    const frequencyRaw = cleanText(cells[3]);
    if (!reading || !meaning || meaning === 'Meaning') continue;

    const word = kanji && kanji !== ' ' ? kanji : reading;
    const key = `${word}|${reading}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const sourceFrequency = /^\d+$/.test(frequencyRaw) ? Number(frequencyRaw) : null;
    out.push({
      rank: out.length + 1,
      word,
      reading,
      english_gloss: meaning,
      source_level: level,
      source_frequency: sourceFrequency,
      source_url: sourceUrl,
      license_note:
        'Wiktionary JLPT appendix content is CC BY-SA; use as a curation candidate source and preserve attribution for derived published content.',
    });
  }
  return out;
}

function main(): void {
  const { input, level, out } = parseArgs(process.argv.slice(2));
  let raw: string;
  try {
    raw = readFileSync(resolve(input), 'utf8');
  } catch (error) {
    die(`cannot read ${input}: ${(error as Error).message}`);
  }

  const candidates = parseJlpt(raw, level);
  if (candidates.length === 0) die('no JLPT candidates parsed');

  const outPath = resolve(out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(candidates, null, 2) + '\n', 'utf8');

  console.log('— Wiktionary JLPT import —');
  console.log(`level:      ${level}`);
  console.log(`candidates: ${candidates.length}`);
  console.log(`out:        ${out}`);
}

main();
