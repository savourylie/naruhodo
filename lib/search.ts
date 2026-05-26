/**
 * Multi-key word search — the in-memory matcher behind the product's "speed
 * lookup" promise (PRD §4.3, §10). One query hits a word whether the user types
 * its kanji (結構), kana reading (けっこう), or Chinese meaning (相當).
 *
 * Intentionally DEPENDENCY-FREE (type-only import, no fuzzy library): the seed
 * is small, so plain case-insensitive substring matching over the four
 * user-facing text fields is fast and predictable (PRD §7 — no index service).
 * Pure and side-effect-free; never mutates the shared `getWords()` instance.
 */
import type { Word } from './types';

/**
 * Filter `words` to those matching `query` (case-insensitive substring) in any
 * of `word`, `reading`, `meaning_zh_tw`, or `meaning_zh_cn`. A blank /
 * whitespace-only query is treated as "no filter" and returns `words`
 * unchanged (same reference), so callers can rely on identity for that case.
 *
 * `toLowerCase()` is a harmless no-op for CJK text and provides
 * case-insensitivity for any romaji / latin content in the meanings.
 */
export function searchWords(words: Word[], query: string): Word[] {
  const q = query.trim().toLowerCase();
  if (!q) return words;
  return words.filter(
    (w) =>
      w.word.toLowerCase().includes(q) ||
      w.reading.toLowerCase().includes(q) ||
      w.meaning_zh_tw.toLowerCase().includes(q) ||
      w.meaning_zh_cn.toLowerCase().includes(q),
  );
}
