/**
 * Chinese-script resolution for word meanings (TICKET-018).
 *
 * Every `Word` carries both a Traditional (`meaning_zh_tw`) and a Simplified
 * (`meaning_zh_cn`) meaning (PRD §5); the 繁/簡 toggle (PRD §4.4) picks which one
 * is shown. This is a pure display switch — no conversion — so it lives in one
 * tiny helper that the Library card and the Practice card back both call, giving
 * meanings a single resolution path. The `Script` union is the shared vocabulary
 * for the toggle, the Settings context, and the card props.
 */
import type { Word, WordSynonym } from '@/lib/types';

/** Active Chinese script for meanings: `'tw'` (Traditional, default) or `'cn'`. */
export type Script = 'tw' | 'cn';

/** Resolve a word's meaning for the active script. */
export function meaningFor(word: Word, script: Script): string {
  return script === 'cn' ? word.meaning_zh_cn : word.meaning_zh_tw;
}

/** Resolve a synonym's short gloss for the active script. */
export function synonymMeaningFor(synonym: WordSynonym, script: Script): string {
  return script === 'cn' ? synonym.meaning_zh_cn : synonym.meaning_zh_tw;
}
