/**
 * Authoritative seed-data check for data/words.json (TICKET-004).
 * Run with:  npx tsx scripts/validate-data.ts   (or: npm run validate:data)
 *
 * Validates every entry against the Word zod schema AND asserts the ticket's
 * acceptance-criteria counts (all WordTypes present, ≥3 false friends with a
 * ⚠️ note, several onomatopoeia, synonyms, unique ids, complete fields, audio
 * null, the canonical 結構 row present). Prints a summary and exits non-zero on any
 * failure so it can gate CI / the Phase-0 checkpoint.
 *
 * Relative imports only — tsx doesn't resolve the @/ alias (mirrors
 * scripts/validate-schema.ts). This script is the bundle-safe place zod runs;
 * the app's lib/data.ts never imports it.
 */
import { wordSchema } from '../lib/schema';
import { WORD_TYPES } from '../lib/types';
import type { Word } from '../lib/types';
import rawWords from '../data/words.json';

const ONOMATOPOEIA: Word['type'] = '擬音語・擬態語';
const MIN_WORD_COUNT = 850;

const errors: string[] = [];
const fail = (msg: string) => errors.push(msg);

// 1) Schema — validate the whole array so issue.path[0] points at the bad row.
const parsed = wordSchema.array().safeParse(rawWords);
if (!parsed.success) {
  for (const issue of parsed.error.issues) {
    const [index, ...rest] = issue.path.map(String);
    fail(`schema [#${index}] ${rest.join('.') || '(root)'}: ${issue.message}`);
  }
}

// Use validated data when available; otherwise fall back to the raw array so
// the count checks still run and report alongside any schema failures.
const data: Word[] = parsed.success ? parsed.data : (rawWords as unknown as Word[]);

// 2) Content scale. This gate moves with the product: MVP used 40–80 entries,
// but the Ogden-parity work should never regress below the first 100-word
// content tranche while the full 850-word catalog is being curated.
if (data.length < MIN_WORD_COUNT) {
  fail(`expected at least ${MIN_WORD_COUNT} entries, got ${data.length}`);
}

// 3) Every WordType represented (all 6, incl. 混種語 — chosen scope).
const present = new Set<string>(data.map((w) => w.type));
for (const t of WORD_TYPES) {
  if (!present.has(t)) fail(`WordType not represented: ${t}`);
}

// 4) Unique ids.
const ids = data.map((w) => w.id);
const dupes = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (dupes.length) fail(`duplicate ids: ${dupes.join(', ')}`);

// 5) False friends: ≥3, each is_false_friend:true with a ⚠️-prefixed note.
const falseFriends = data.filter((w) => w.is_false_friend === true);
if (falseFriends.length < 3) {
  fail(`expected ≥3 false friends, got ${falseFriends.length}`);
}
for (const w of falseFriends) {
  if (typeof w.note !== 'string' || !w.note.startsWith('⚠️')) {
    fail(`false friend ${w.id} (${w.word}): note must start with ⚠️ (got ${JSON.stringify(w.note)})`);
  }
}

// 6) Onomatopoeia: several present.
const onomatopoeia = data.filter((w) => w.type === ONOMATOPOEIA);
if (onomatopoeia.length < 3) {
  fail(`expected several onomatopoeia (${ONOMATOPOEIA}), got ${onomatopoeia.length}`);
}

// 7) Per-entry completeness: both meanings, pos, full example, audio === null.
for (const w of data) {
  if (!w.meaning_zh_tw) fail(`${w.id}: empty meaning_zh_tw`);
  if (!w.meaning_zh_cn) fail(`${w.id}: empty meaning_zh_cn`);
  if (w.meaning_zh_tw.includes('相關概念') || w.meaning_zh_cn.includes('相关概念')) {
    fail(`${w.id}: placeholder meaning must be replaced`);
  }
  if (!w.pos) fail(`${w.id}: empty pos`);
  if (!w.example?.ja || !w.example?.reading || !w.example?.zh) {
    fail(`${w.id}: incomplete example`);
  }
  if (!Array.isArray(w.synonyms) || w.synonyms.length < 1) {
    fail(`${w.id}: expected at least one synonym / near-equivalent`);
  }
  w.synonyms.forEach((synonym, i) => {
    if (!synonym.word) fail(`${w.id}.synonyms[${i}]: empty word`);
    if (synonym.word === `${w.word}のこと`) {
      fail(`${w.id}.synonyms[${i}]: generated fallback synonym must be replaced`);
    }
    if (!synonym.meaning_zh_tw) fail(`${w.id}.synonyms[${i}]: empty meaning_zh_tw`);
    if (!synonym.meaning_zh_cn) fail(`${w.id}.synonyms[${i}]: empty meaning_zh_cn`);
    if (
      synonym.meaning_zh_tw.includes('相關概念') ||
      synonym.meaning_zh_cn.includes('相关概念')
    ) {
      fail(`${w.id}.synonyms[${i}]: placeholder meaning must be replaced`);
    }
  });
  if (w.audio !== null) fail(`${w.id}: audio must be null (got ${JSON.stringify(w.audio)})`);
}

// 8) Canonical PRD §5 / §10 entry present (search test: けっこう / 結構 / 相當).
const kekkou = data.find((w) => w.id === 'w0510');
if (!kekkou || kekkou.word !== '結構' || kekkou.reading !== 'けっこう') {
  fail('canonical 結構/けっこう (id w0510) entry is missing or altered');
} else if (!kekkou.meaning_zh_tw.includes('相當')) {
  fail('結構.meaning_zh_tw must contain 相當 (PRD §10 search test)');
}

// --- Summary ---
console.log('— Naruhodo seed-data validation —');
console.log(`entries:        ${data.length}`);
console.log(`categories:     ${present.size}/${WORD_TYPES.length} present (${WORD_TYPES.filter((t) => present.has(t)).join(' ')})`);
console.log(`false friends:  ${falseFriends.length}`);
console.log(`onomatopoeia:   ${onomatopoeia.length}`);
console.log(`synonyms:       ${data.reduce((sum, w) => sum + w.synonyms.length, 0)}`);
console.log(`unique ids:     ${new Set(ids).size === ids.length ? 'yes' : 'NO'}`);

if (errors.length) {
  console.error(`\n❌ ${errors.length} problem(s):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('\n✅ all seed-data checks passed.');
