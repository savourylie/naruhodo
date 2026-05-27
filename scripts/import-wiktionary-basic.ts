/**
 * Parse Wiktionary's "Appendix:1000 Japanese basic words" raw wikitext into a
 * lightweight candidate list for Naruhodo curation.
 *
 * Usage:
 *   curl -L "https://en.wiktionary.org/w/index.php?title=Appendix:1000_Japanese_basic_words&action=raw" \
 *     > /tmp/wiktionary-japanese-basic.raw
 *   npm run import-wiktionary-basic -- /tmp/wiktionary-japanese-basic.raw
 *
 * This intentionally does NOT write data/words.json. The Wiktionary list is a
 * candidate source: each row still needs Japanese reading verification,
 * Traditional/Simplified Chinese glosses, examples, false-friend review, and
 * synonym curation before it belongs in the live learning dataset.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const SOURCE_URL =
  'https://en.wiktionary.org/wiki/Appendix:1000_Japanese_basic_words';
const DEFAULT_OUT = 'data/word-candidates.wiktionary-basic.json';

interface Candidate {
  rank: number;
  word: string;
  reading: string;
  english_gloss: string;
  romaji: string | null;
  source_section: string;
  source_url: string;
  license_note: string;
}

function die(message: string): never {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function parseArgs(argv: string[]): { input: string; out: string } {
  const input = argv[0];
  if (!input || input === '-h' || input === '--help') {
    console.log(
      [
        'Usage: npm run import-wiktionary-basic -- <raw-wikitext-file> [out.json]',
        '',
        `Default out: ${DEFAULT_OUT}`,
      ].join('\n'),
    );
    process.exit(input ? 0 : 1);
  }
  return { input, out: argv[1] ?? DEFAULT_OUT };
}

function stripMarkup(text: string): string {
  return text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/''/g, '')
    .replace(/\[\[|\]\]/g, '')
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isKanaOnly(text: string): boolean {
  return /^[\u3040-\u309fー・\s]+$/.test(text);
}

function isJapaneseToken(text: string): boolean {
  return /[\u3040-\u30ff\u3400-\u9fff]/.test(text);
}

function parseCandidates(raw: string): Candidate[] {
  const candidates: Candidate[] = [];
  const seen = new Set<string>();
  let section = 'Unsectioned';

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    const heading = line.match(/^={2,4}\s*(.+?)\s*={2,4}$/);
    if (heading) {
      section = stripMarkup(heading[1]);
      continue;
    }

    if (!line.startsWith('*')) continue;
    const tokenMatches = [...line.matchAll(/\{\{l\|ja\|([^}|]+)(?:\|[^}]*)?\}\}/g)];
    const tokens = tokenMatches.map((m) => stripMarkup(m[1])).filter(isJapaneseToken);
    if (tokens.length === 0) continue;

    const dashSplit = line.split(/\s+[–-]\s+/);
    if (dashSplit.length < 2) continue;
    const glossWithRomaji = dashSplit.slice(1).join(' - ');
    const romaji = glossWithRomaji.match(/\(''([^']+)''/)?.[1]?.trim() ?? null;
    const englishGloss = stripMarkup(glossWithRomaji.replace(/\(''[^']+''[^)]*\)/g, ''));
    if (!englishGloss) continue;

    const reading = tokens.find(isKanaOnly) ?? tokens[0];
    const word = tokens.find((token) => token !== reading && !isKanaOnly(token)) ?? tokens[0];
    const key = `${word}|${reading}|${englishGloss}`;
    if (seen.has(key)) continue;
    seen.add(key);

    candidates.push({
      rank: candidates.length + 1,
      word,
      reading,
      english_gloss: englishGloss,
      romaji,
      source_section: section,
      source_url: SOURCE_URL,
      license_note:
        'Wiktionary content is CC BY-SA; use as a curation candidate source and preserve attribution for derived published content.',
    });
  }

  return candidates;
}

function main(): void {
  const { input, out } = parseArgs(process.argv.slice(2));
  let raw: string;
  try {
    raw = readFileSync(resolve(input), 'utf8');
  } catch (error) {
    die(`cannot read ${input}: ${(error as Error).message}`);
  }

  const candidates = parseCandidates(raw);
  if (candidates.length === 0) die('no candidates parsed');

  const outPath = resolve(out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(candidates, null, 2) + '\n', 'utf8');

  console.log(`— Wiktionary Japanese basic words import —`);
  console.log(`candidates: ${candidates.length}`);
  console.log(`out:        ${out}`);
}

main();
