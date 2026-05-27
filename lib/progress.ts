/**
 * Progress projection (TICKET-021) — turns the flat practiced-id Set from
 * ProgressContext into the counts the Library renders: an overall "X / total" and
 * per-tranche progress. Pure and dependency-light (type-only Word import, no zod),
 * a single pass over the word list in the style of getTrancheSummaries() (lib/data.ts).
 *
 * Counting is a MEMBERSHIP JOIN — a word contributes to a count only if its id is in
 * the practiced set — so the word data stays the single source of truth for tranche
 * membership and totals, and any stale practiced id (a word since removed or re-tranched)
 * simply fails the join and is ignored. No backend, no SRS (PRD §2).
 */
import type { Word } from './types';

/** Per-tranche practiced/total counts and whether the batch is fully practiced. */
export interface TrancheProgress {
  /** Tranche number (matches Word.tranche / TrancheSummary.tranche). */
  tranche: number;
  /** Words in this tranche the learner has practiced. */
  practiced: number;
  /** Total words in this tranche (from the data, not the practiced set). */
  total: number;
  /** True once every word in the tranche is practiced (and the tranche is non-empty). */
  complete: boolean;
}

/** Overall + per-tranche progress derived from the word list and the practiced-id set. */
export interface ProgressResult {
  /** Overall counts across all words. */
  overall: { practiced: number; total: number };
  /** Per-tranche counts, keyed by tranche number (parallels getTrancheSummaries). */
  byTranche: Map<number, TrancheProgress>;
}

/**
 * Project `practiced` (a Set of word ids) over `words` into overall and per-tranche
 * counts. Single pass; `complete` is finalised once totals are known and guards
 * `total > 0`, so an empty group never reports "complete" (and a caller sizing a
 * progress bar never divides by zero).
 */
export function computeProgress(
  words: Word[],
  practiced: ReadonlySet<string>,
): ProgressResult {
  let overallPracticed = 0;
  const byTranche = new Map<number, TrancheProgress>();

  for (const w of words) {
    const isPracticed = practiced.has(w.id);
    if (isPracticed) overallPracticed += 1;

    const acc = byTranche.get(w.tranche);
    if (acc === undefined) {
      byTranche.set(w.tranche, {
        tranche: w.tranche,
        practiced: isPracticed ? 1 : 0,
        total: 1,
        complete: false,
      });
    } else {
      acc.total += 1;
      if (isPracticed) acc.practiced += 1;
    }
  }

  for (const tp of byTranche.values()) {
    tp.complete = tp.total > 0 && tp.practiced === tp.total;
  }

  return {
    overall: { practiced: overallPracticed, total: words.length },
    byTranche,
  };
}
