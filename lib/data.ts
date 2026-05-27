/**
 * Seed-data loader — the single entry point the app reads words through.
 *
 * Statically imports data/words.json (inlined into the bundle at build time —
 * export-safe, no runtime fetch / no 404 risk under `output: 'export'`) and
 * exposes it as a typed `Word[]`.
 *
 * Intentionally ZOD-FREE at module top level: this module is imported by client
 * components, and lib/types.ts is deliberately dependency-free so zod never
 * enters their bundle (see the note atop lib/types.ts). The optional dev-only
 * validation at the bottom loads the schema via a guarded dynamic import that
 * the production build dead-code-eliminates. The authoritative, bundle-safe
 * check lives in scripts/validate-data.ts (`npm run validate:data`).
 */
import type { TrancheSummary, Word, WordType } from './types';
import { trancheLevels, WORD_TYPES } from './types';
import wordsJson from '../data/words.json';

// Single trust boundary: the JSON is cast to Word[] exactly once, here.
// scripts/validate-data.ts guarantees the cast is honest.
const words: Word[] = wordsJson as Word[];

/**
 * All seed words. The returned array is the shared module-level instance —
 * callers must treat it as read-only (e.g. copy before sorting in place).
 */
export function getWords(): Word[] {
  return words;
}

/**
 * Distinct tranche numbers present in the data, ascending. For the seed this is
 * `[1]`. Kept as a lightweight primitive; the Tranche Rail (TICKET-020) renders
 * from `getTrancheSummaries()` below, which carries the count/range/level too.
 */
export function getTranches(): number[] {
  return [...new Set(words.map((w) => w.tranche))].sort((a, b) => a - b);
}

/**
 * One summary per distinct tranche present in the data, ascending — the rows the
 * Tranche Rail renders (TICKET-020). Single pass over `words`: groups by tranche,
 * tracking count and the running min/max `freq_rank` (the batch's range). The
 * level label comes from `trancheLevels`, falling back to "Batch N" so a
 * newly-added tranche always renders even before its label is authored.
 *
 * Only non-empty tranches appear (every emitted tranche has ≥1 word), so the
 * page can safely default its selection to `summaries[0].tranche`. For the seed
 * this returns a single summary for tranche 1.
 */
export function getTrancheSummaries(): TrancheSummary[] {
  const byTranche = new Map<
    number,
    { count: number; rangeStart: number; rangeEnd: number }
  >();

  for (const w of words) {
    const acc = byTranche.get(w.tranche);
    if (acc === undefined) {
      byTranche.set(w.tranche, {
        count: 1,
        rangeStart: w.freq_rank,
        rangeEnd: w.freq_rank,
      });
    } else {
      acc.count += 1;
      if (w.freq_rank < acc.rangeStart) acc.rangeStart = w.freq_rank;
      if (w.freq_rank > acc.rangeEnd) acc.rangeEnd = w.freq_rank;
    }
  }

  return [...byTranche.entries()]
    .sort(([a], [b]) => a - b)
    .map(([tranche, { count, rangeStart, rangeEnd }]) => ({
      tranche,
      count,
      rangeStart,
      rangeEnd,
      level: trancheLevels[tranche]?.level ?? `Batch ${tranche}`,
    }));
}

/**
 * Distinct WordTypes present in the data, returned in canonical WORD_TYPES
 * order (not JSON authoring order) so the category filter row (TICKET-011) is
 * deterministic. Only types that actually appear are returned.
 */
export function getCategories(): WordType[] {
  const present = new Set<WordType>(words.map((w) => w.type));
  return WORD_TYPES.filter((t) => present.has(t));
}

// Dev-only authoring guard. In the production build `process.env.NODE_ENV` is
// statically replaced with 'production', so this whole block — and the zod
// chunk the dynamic import pulls — is dead-code-eliminated. safeParse +
// fire-and-forget means it never throws or blocks module evaluation. It logs to
// the browser console only once a component actually imports this module.
if (process.env.NODE_ENV !== 'production') {
  void import('./schema').then(({ wordSchema }) => {
    const result = wordSchema.array().safeParse(words);
    if (!result.success) {
      console.error(
        '[naruhodo] data/words.json failed schema validation:',
        result.error.issues,
      );
    }
  });
}
