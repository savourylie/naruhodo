/**
 * Frequency-list import & validation CLI (TICKET-023).
 *
 *   npm run import-words -- <input> [options]
 *   npx tsx scripts/import-words.ts <input> [options]
 *
 * Ingests an OPEN frequency list (CSV or JSON), maps each row into the `Word`
 * shape (PRD §5), validates every row against the zod schema (lib/schema.ts —
 * the single source of truth, never redefined here), assigns a `tranche` from
 * `freq_rank` using a configurable batch size, and writes a clean, sorted
 * `Word[]` JSON. The pipeline turns content expansion toward the PRD's
 * 1000–2000-word target (§6) into a repeatable, validated step instead of
 * hand-editing JSON by row.
 *
 * Design notes:
 *  - Fields a raw frequency list won't carry (meaning_zh_tw/cn, note,
 *    is_false_friend, example, synonyms) are filled with SAFE PLACEHOLDERS
 *    (empty strings, null, false, []) so the output still validates, and the
 *    summary reports how many rows need manual curation. False friends + onomatopoeia stay
 *    hand-curated per PRD §6 — this script never invents them.
 *  - The input format is pluggable (CSV / JSON, auto-detected by extension or
 *    forced with --format) so the open source list (PRD §12, TBD) can be
 *    swapped without touching the mapping. Do NOT commit any copyrighted table.
 *  - Output defaults to data/words.generated.json so a stray run never clobbers
 *    the hand-curated seed (data/words.json). Pass --out data/words.json to
 *    replace the live dataset on purpose.
 *  - Idempotent: deterministic id generation + a stable freq_rank/id sort mean
 *    re-running on the same input produces byte-identical output.
 *
 * Relative imports only — tsx doesn't resolve the @/ alias (mirrors the other
 * scripts/*.ts). This is a bundle-safe place for zod to run; the app never
 * imports it.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { wordSchema } from '../lib/schema';
import type { Word } from '../lib/types';

const DEFAULT_BATCH_SIZE = 200; // ~tranche size per PRD §6 (150–250) & convention.
const DEFAULT_OUT = 'data/words.generated.json';

interface Options {
  input: string;
  out: string;
  batchSize: number;
  format: 'csv' | 'json' | 'auto';
  strict: boolean;
}

/** A raw source record: normalized lowercase keys → cell values. */
type RawRecord = Record<string, unknown>;

const USAGE = `
Naruhodo frequency-list import (TICKET-023)

Usage:
  npm run import-words -- <input> [options]

Arguments:
  <input>                 Path to the frequency list (.csv or .json).

Options:
  -o, --out <path>        Output path        (default: ${DEFAULT_OUT})
  -b, --batch-size <n>    Words per tranche   (default: ${DEFAULT_BATCH_SIZE})
      --format <csv|json> Force input format  (default: inferred from extension)
      --strict            Exit non-zero if ANY row is invalid (default: invalid
                          rows are reported and excluded, the run still succeeds)
  -h, --help              Show this help.

Source columns (CSV header / JSON keys): word, reading, type, freq_rank are
read from the list; pos is optional. meaning_zh_tw, meaning_zh_cn, note,
is_false_friend, example.{ja,reading,zh}, synonyms, audio are placeholders for
manual curation if absent. 'rank'/'frequency' alias freq_rank; 'category'
aliases type. CSV synonyms can be a comma/semicolon/pipe-separated word list;
JSON synonyms can be an array of strings or { word, reading, meaning_zh_tw,
meaning_zh_cn } objects.
`.trimStart();

// ---------------------------------------------------------------------------
// CLI parsing
// ---------------------------------------------------------------------------

function parseArgs(argv: string[]): Options {
  const opts: Options = {
    input: '',
    out: DEFAULT_OUT,
    batchSize: DEFAULT_BATCH_SIZE,
    format: 'auto',
    strict: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '-h':
      case '--help':
        console.log(USAGE);
        process.exit(0);
        break;
      case '-o':
      case '--out':
        opts.out = requireValue(argv, ++i, arg);
        break;
      case '-b':
      case '--batch-size': {
        const raw = requireValue(argv, ++i, arg);
        const n = Number(raw);
        if (!Number.isInteger(n) || n < 1) {
          die(`--batch-size must be a positive integer (got ${JSON.stringify(raw)})`);
        }
        opts.batchSize = n;
        break;
      }
      case '--format': {
        const raw = requireValue(argv, ++i, arg);
        if (raw !== 'csv' && raw !== 'json') {
          die(`--format must be 'csv' or 'json' (got ${JSON.stringify(raw)})`);
        }
        opts.format = raw;
        break;
      }
      case '--strict':
        opts.strict = true;
        break;
      default:
        if (arg.startsWith('-')) die(`unknown option: ${arg}\n\n${USAGE}`);
        else if (!opts.input) opts.input = arg;
        else die(`unexpected extra argument: ${arg}`);
    }
  }

  if (!opts.input) die(`no input file given.\n\n${USAGE}`);
  return opts;
}

function requireValue(argv: string[], i: number, flag: string): string {
  const v = argv[i];
  if (v === undefined || v.startsWith('-')) die(`${flag} requires a value`);
  return v;
}

function die(msg: string): never {
  console.error(`✖ ${msg}`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Input readers (pluggable: CSV / JSON → RawRecord[])
// ---------------------------------------------------------------------------

function detectFormat(opts: Options): 'csv' | 'json' {
  if (opts.format !== 'auto') return opts.format;
  const ext = extname(opts.input).toLowerCase();
  if (ext === '.csv') return 'csv';
  if (ext === '.json') return 'json';
  die(`cannot infer format from extension "${ext || '(none)'}"; pass --format csv|json`);
}

function readRecords(opts: Options): RawRecord[] {
  let text: string;
  try {
    text = readFileSync(resolve(opts.input), 'utf8');
  } catch (err) {
    die(`cannot read input file "${opts.input}": ${(err as Error).message}`);
  }
  return detectFormat(opts) === 'csv' ? readCsv(text) : readJson(text);
}

/**
 * Minimal RFC-4180-ish CSV parser (no dependency): handles quoted fields,
 * embedded commas/newlines, "" escapes, CRLF, and a leading BOM. The first
 * non-empty row is the header; cells map to normalized lowercase keys.
 */
function readCsv(text: string): RawRecord[] {
  const rows = parseCsvRows(text).filter((r) => !(r.length === 1 && r[0].trim() === ''));
  if (rows.length === 0) die('input CSV is empty');

  const header = rows[0].map((h) => normalizeKey(h));
  const required = ['word', 'reading', 'type', 'freq_rank'];
  const missing = required.filter((c) => !header.includes(c) && !headerHasAlias(header, c));
  if (missing.length) {
    die(`CSV header is missing required column(s): ${missing.join(', ')}\nfound: ${header.join(', ')}`);
  }

  return rows.slice(1).map((cells) => {
    const rec: RawRecord = {};
    header.forEach((key, i) => {
      if (key) rec[key] = cells[i] ?? '';
    });
    return rec;
  });
}

function headerHasAlias(header: string[], col: string): boolean {
  const aliases: Record<string, string[]> = {
    freq_rank: ['rank', 'frequency', 'freq'],
    type: ['category'],
  };
  return (aliases[col] ?? []).some((a) => header.includes(a));
}

function parseCsvRows(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (c !== '\r') {
      field += c;
    }
  }
  // Flush the final field/row if the file didn't end with a newline.
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function readJson(text: string): RawRecord[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    die(`input JSON is not valid: ${(err as Error).message}`);
  }
  // Accept either a bare array or a { "words": [...] } wrapper.
  const arr = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { words?: unknown }).words)
      ? (parsed as { words: unknown[] }).words
      : die('input JSON must be an array of records (or an object with a "words" array)');

  return arr.map((row, i) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      die(`input JSON record #${i + 1} is not an object`);
    }
    // Normalize top-level keys to lowercase so JSON and CSV share one mapper.
    const rec: RawRecord = {};
    for (const [k, v] of Object.entries(row as Record<string, unknown>)) {
      rec[normalizeKey(k)] = v;
    }
    return rec;
  });
}

function normalizeKey(k: string): string {
  return k.trim().toLowerCase();
}

// ---------------------------------------------------------------------------
// Mapping: RawRecord → candidate Word (validated downstream by zod)
// ---------------------------------------------------------------------------

/** Read the first present alias from a record as a trimmed string, or undefined. */
function getStr(rec: RawRecord, keys: string[]): string | undefined {
  for (const k of keys) {
    const v = rec[k];
    if (v === undefined || v === null) continue;
    const s = typeof v === 'string' ? v.trim() : String(v);
    if (s !== '') return s;
  }
  return undefined;
}

function toInt(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined;
  const n = Number(raw);
  return Number.isInteger(n) ? n : undefined;
}

/**
 * Map known string spellings to booleans so CSV ("true"/"1"/"yes") works.
 * An UNRECOGNIZED non-empty value is returned verbatim so the schema rejects it
 * (AC: "non-boolean is_false_friend" must be reported, not silently coerced).
 * Missing/empty defaults to false.
 */
function coerceBoolean(raw: unknown): unknown {
  if (typeof raw === 'boolean') return raw;
  if (raw === undefined || raw === null || raw === '') return false;
  const s = String(raw).trim().toLowerCase();
  if (['true', '1', 'yes', 'y'].includes(s)) return true;
  if (['false', '0', 'no', 'n'].includes(s)) return false;
  return raw; // leave invalid → schema reports it
}

function parseSynonyms(raw: unknown): unknown {
  if (raw === undefined || raw === null || raw === '') return [];
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (typeof item === 'string') {
          const word = item.trim();
          return word
            ? { word, reading: null, meaning_zh_tw: '', meaning_zh_cn: '' }
            : null;
        }
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          const word = typeof obj.word === 'string' ? obj.word.trim() : '';
          if (!word) return null;
          return {
            word,
            reading: typeof obj.reading === 'string' && obj.reading.trim() ? obj.reading.trim() : null,
            meaning_zh_tw:
              typeof obj.meaning_zh_tw === 'string' ? obj.meaning_zh_tw.trim() : '',
            meaning_zh_cn:
              typeof obj.meaning_zh_cn === 'string' ? obj.meaning_zh_cn.trim() : '',
          };
        }
        return item;
      })
      .filter(Boolean);
  }

  const text = String(raw).trim();
  if (!text) return [];
  return text
    .split(/[、,;|]/)
    .map((word) => word.trim())
    .filter(Boolean)
    .map((word) => ({ word, reading: null, meaning_zh_tw: '', meaning_zh_cn: '' }));
}

/** Tranche from a 1-indexed freq_rank: 1..N→1, N+1..2N→2, … (clamped ≥1). */
function trancheFor(freqRank: number, batchSize: number): number {
  return Math.max(1, Math.floor((freqRank - 1) / batchSize) + 1);
}

/** Build a candidate object in `Word` shape. Returned as unknown — zod judges it. */
function buildCandidate(rec: RawRecord, batchSize: number): unknown {
  const freqRank = toInt(getStr(rec, ['freq_rank', 'rank', 'frequency', 'freq']));

  // example: nested object (JSON) takes precedence over flat columns (CSV).
  const nested = rec['example'];
  const ex =
    nested && typeof nested === 'object' && !Array.isArray(nested)
      ? (nested as Record<string, unknown>)
      : undefined;
  const exGet = (nestedKey: string, flatKey: string): string =>
    (ex && typeof ex[nestedKey] === 'string' ? (ex[nestedKey] as string).trim() : undefined) ??
    getStr(rec, [flatKey]) ??
    '';

  return {
    id: getStr(rec, ['id']) ?? (freqRank !== undefined ? `w${String(freqRank).padStart(4, '0')}` : undefined),
    word: getStr(rec, ['word']),
    reading: getStr(rec, ['reading']),
    type: getStr(rec, ['type', 'category']),
    pos: getStr(rec, ['pos']) ?? '',
    meaning_zh_tw: getStr(rec, ['meaning_zh_tw']) ?? '',
    meaning_zh_cn: getStr(rec, ['meaning_zh_cn']) ?? '',
    note: getStr(rec, ['note']) ?? null,
    is_false_friend: coerceBoolean(rec['is_false_friend']),
    example: {
      ja: exGet('ja', 'example_ja'),
      reading: exGet('reading', 'example_reading'),
      zh: exGet('zh', 'example_zh'),
    },
    synonyms: parseSynonyms(rec['synonyms'] ?? rec['related_words'] ?? rec['near_synonyms']),
    // freq_rank may be undefined when unparseable; passed through so the schema
    // emits a clear "expected number" message rather than us guessing a value.
    freq_rank: freqRank,
    tranche: freqRank !== undefined ? trancheFor(freqRank, batchSize) : 0,
    audio: getStr(rec, ['audio']) ?? null,
  };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

interface Rejection {
  row: number; // 1-based source row (excludes the CSV header)
  reason: string;
}

function main(): void {
  const opts = parseArgs(process.argv.slice(2));
  const records = readRecords(opts);

  const valid: Word[] = [];
  const rejections: Rejection[] = [];
  const seenIds = new Map<string, number>(); // id → first source row that used it

  records.forEach((rec, idx) => {
    const sourceRow = idx + 1;
    const candidate = buildCandidate(rec, opts.batchSize);
    const result = wordSchema.safeParse(candidate);

    if (!result.success) {
      const reason = result.error.issues
        .map((iss) => `${iss.path.join('.') || '(root)'}: ${iss.message}`)
        .join('; ');
      rejections.push({ row: sourceRow, reason });
      return;
    }

    const word = result.data;
    const firstSeen = seenIds.get(word.id);
    if (firstSeen !== undefined) {
      rejections.push({
        row: sourceRow,
        reason: `duplicate id "${word.id}" (first seen at row ${firstSeen})`,
      });
      return;
    }
    seenIds.set(word.id, sourceRow);
    valid.push(word);
  });

  // Deterministic order → idempotent output (freq_rank asc, id as tie-break).
  valid.sort((a, b) => a.freq_rank - b.freq_rank || a.id.localeCompare(b.id));

  // Per-tranche counts (sorted by tranche number).
  const perTranche = new Map<number, number>();
  for (const w of valid) perTranche.set(w.tranche, (perTranche.get(w.tranche) ?? 0) + 1);

  // Rows that still need human curation (placeholders survived).
  const needsCuration = valid.filter(
    (w) =>
      w.meaning_zh_tw === '' ||
      w.example.ja === '' ||
      w.synonyms.length === 0 ||
      w.synonyms.some((s) => s.meaning_zh_tw === '' || s.meaning_zh_cn === ''),
  ).length;

  // --- Summary ---
  const fmt = detectFormat(opts);
  console.log('— Naruhodo word import —');
  console.log(`input:          ${opts.input} (${fmt})`);
  console.log(`batch size:     ${opts.batchSize}`);
  console.log(`rows in:        ${records.length}`);
  console.log(`valid:          ${valid.length}`);
  console.log(`rejected:       ${rejections.length}`);
  console.log(
    `per-tranche:    ${
      [...perTranche.entries()]
        .sort(([a], [b]) => a - b)
        .map(([t, c]) => `T${t}:${c}`)
        .join('  ') || '(none)'
    }`,
  );
  if (needsCuration > 0) {
    console.log(`needs curation: ${needsCuration} row(s) have placeholder meaning/example`);
  }

  if (rejections.length > 0) {
    const CAP = 25;
    console.error(`\n⚠ ${rejections.length} rejected row(s):`);
    for (const r of rejections.slice(0, CAP)) {
      console.error(`  - row ${r.row}: ${r.reason}`);
    }
    if (rejections.length > CAP) console.error(`  … and ${rejections.length - CAP} more`);
  }

  // --strict: any rejection fails the run, nothing is written.
  if (opts.strict && rejections.length > 0) {
    console.error('\n✖ --strict: aborting without writing output (fix the rejected rows).');
    process.exit(1);
  }

  // Nothing valid to write from a non-empty input is a hard failure.
  if (valid.length === 0) {
    console.error(`\n✖ no valid rows produced — output not written.`);
    process.exit(1);
  }

  const outPath = resolve(opts.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(valid, null, 2) + '\n', 'utf8');
  console.log(`\n✅ wrote ${valid.length} word(s) → ${opts.out}`);
}

main();
