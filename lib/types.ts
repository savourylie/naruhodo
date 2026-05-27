/**
 * Naruhodo core data contract — the `Word` shape and category taxonomy the
 * whole app is built on (PRD §5: "整個專案的核心資料契約").
 *
 * This module is intentionally DEPENDENCY-FREE (no zod import) so that any
 * component needing only the types or category metadata never pulls zod into
 * its bundle. `lib/schema.ts` mirrors these definitions in zod and asserts, at
 * compile time, that the two can never drift apart.
 */

/**
 * Word classification.
 *
 * Taxonomy reconciliation — PRD §5 vs §4.2:
 *   PRD §5's data-model table lists `type` as 和語 | 漢語 | 外来語 | 混種語,
 *   but the user-facing classification (§4.2) and every mockup (card tag +
 *   filter row) use 和語 / 漢語 / 外来語 / 擬音語・擬態語 / 副詞・接続詞.
 * Because `type` drives BOTH the card chip and the filter chips, we adopt the
 * user-facing taxonomy as canonical and keep 混種語 as a rarely-used fallback
 * (hybrid words that don't fit the five primary buckets). Defined once here so
 * the union type and the zod enum can't disagree.
 */
export const WORD_TYPES = [
  '和語',
  '漢語',
  '外来語',
  '擬音語・擬態語',
  '副詞・接続詞',
  '混種語',
] as const;

export type WordType = (typeof WORD_TYPES)[number];

/** Example-sentence triple (PRD §5 `example`). */
export interface WordExample {
  /** Japanese sentence (kanji/kana). */
  ja: string;
  /** The same sentence rendered fully in kana (its reading). */
  reading: string;
  /** Chinese translation. */
  zh: string;
}

/**
 * A close synonym or near-equivalent shown on word cards and practice answers.
 * Meanings are script-specific for the same reason `Word` meanings are: the app
 * never auto-converts Chinese text at runtime.
 */
export interface WordSynonym {
  /** Japanese surface form. */
  word: string;
  /** Kana reading, or null when the surface is already kana / not yet curated. */
  reading: string | null;
  /** Traditional-Chinese short gloss. */
  meaning_zh_tw: string;
  /** Simplified-Chinese short gloss. */
  meaning_zh_cn: string;
}

/**
 * A single dictionary entry. One `Word` === one JSON object in the seed data
 * and the import pipeline. Mirrors PRD §5 exactly.
 */
export interface Word {
  /** Unique id, e.g. "w0510". */
  id: string;
  /** Surface form (kanji or kana) — the card FRONT. */
  word: string;
  /** Reading in kana — the card's "answer". */
  reading: string;
  /** Classification; drives chip colour and filtering. */
  type: WordType;
  /** Part of speech, free text, e.g. "副詞・形容動詞". */
  pos: string;
  /** Traditional-Chinese meaning. */
  meaning_zh_tw: string;
  /** Simplified-Chinese meaning. */
  meaning_zh_cn: string;
  /** Warning / supplementary note (⚠️-prefixed); null when there is none. */
  note: string | null;
  /** Drives the red false-friend warning UI. */
  is_false_friend: boolean;
  /** Context example. */
  example: WordExample;
  /** Close synonyms / near-equivalents for cross-linking and recall. */
  synonyms: WordSynonym[];
  /** Frequency rank — drives ordering and tranche assignment. */
  freq_rank: number;
  /** Batch number (1, 2, 3…) for the "finish a batch" progression. */
  tranche: number;
  /** Audio URL; null by default (Web Speech TTS is used at runtime). */
  audio: string | null;
}

/**
 * Display + colour metadata for a `WordType`. Single source of truth so
 * TICKET-007 (card chips) and TICKET-011 (filter chips) never hard-code labels
 * or colours.
 */
export interface CategoryMeta {
  /** Japanese label — used by the filter chips (PRD §4.2). */
  label: string;
  /** English label — used by the small card tag in the mockups. */
  labelEn: string;
  /**
   * Design-token colour NAME (matches the Tailwind / CSS-var tokens added in
   * TICKET-002), e.g. "wago-blue". Consume as `text-<color>` / `border-<color>`.
   *
   * NOTE: the mockups tint card tags as `bg-<color>/10`, but the var()-based
   * tokens don't support Tailwind's slash-opacity modifier (see the note in
   * tailwind.config.ts). Producing that tint is TICKET-007's job; we store only
   * the token name here, never a baked `bg-…/10` class that would silently fail.
   */
  color: string;
}

export const categoryMeta: Record<WordType, CategoryMeta> = {
  '和語': { label: '和語', labelEn: 'Wago', color: 'wago-blue' },
  '漢語': { label: '漢語', labelEn: 'Kango', color: 'kango-green' },
  '外来語': { label: '外来語', labelEn: 'Gairaigo', color: 'gairaigo-orange' },
  '擬音語・擬態語': {
    label: '擬音語・擬態語',
    labelEn: 'Onomatopoeia',
    color: 'onomatopoeia-purple',
  },
  // 副詞・接続詞 and 混種語 have no dedicated colour token — they use the
  // neutral secondary-text token.
  '副詞・接続詞': { label: '副詞・接続詞', labelEn: 'Adverb', color: 'on-surface-variant' },
  '混種語': { label: '混種語', labelEn: 'Hybrid', color: 'on-surface-variant' },
};

/**
 * Display label for a tranche. Kept as the single source of truth for the
 * human-readable "level" name (e.g. "Foundations") the Tranche Rail shows
 * beneath each batch's numeric range (TICKET-020).
 */
export interface TrancheLevel {
  /** Level / theme name for the batch, e.g. "Foundations". Free text. */
  level: string;
}

/**
 * Per-tranche level labels, keyed by tranche number. The seed is all tranche 1,
 * so only tranche 1 has an entry here; `getTrancheSummaries()` (lib/data.ts)
 * falls back to a generated "Batch N" label for any tranche missing an entry,
 * so adding tranche 2+ words never breaks the rail before its label is authored.
 */
export const trancheLevels: Record<number, TrancheLevel> = {
  1: { level: 'Foundations' },
  2: { level: 'Daily Life' },
  3: { level: 'People & Society' },
  4: { level: 'Ideas & Feelings' },
  5: { level: 'Advanced Links' },
};

/**
 * One row the Tranche Rail renders, derived from the data (TICKET-020). `count`
 * drives the "Tranche N · X words" heading; `rangeStart`/`rangeEnd` are the
 * freq_rank span actually present in the batch. Per-tranche PROGRESS (how many
 * are learned) is out of scope here — that arrives in TICKET-021.
 */
export interface TrancheSummary {
  /** Tranche number (the value stored on `Word.tranche`). */
  tranche: number;
  /** Number of words in this tranche. */
  count: number;
  /** Lowest freq_rank present in the tranche. */
  rangeStart: number;
  /** Highest freq_rank present in the tranche. */
  rangeEnd: number;
  /** Level label from `trancheLevels`, or a generated "Batch N" fallback. */
  level: string;
}
