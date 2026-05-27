import type { ReactNode } from 'react';

interface RubyProps {
  /**
   * The foreground text the reading annotates. A ReactNode (not just a string) so
   * callers can pass already-decorated content — e.g. the example sentence's target
   * word with its emphasis (FlipCard).
   */
  base: ReactNode;
  /** The kana reading to show above `base`. Omit / empty to render `base` alone. */
  reading?: string;
  /** Whether furigana is active. When false, renders `base` with no <ruby>/<rt>. */
  furigana: boolean;
  /** Classes for the wrapper (e.g. sizing); usually the parent <p>/<span> carries these. */
  className?: string;
}

/**
 * Ruby (TICKET-017) — renders Japanese text with optional furigana above it.
 *
 * MVP is WHOLE-STRING ruby: the entire `reading` is placed in a single <rt> over the
 * entire `base` (DEFERRED: precise per-kanji / per-mora alignment — that needs a
 * tokeniser/mora-splitter and is out of scope here). The <rt> is sized by the `rt`
 * rule in app/globals.css (ruby-text: serif 12px/400).
 *
 * Presentational only: it takes `furigana` as a prop rather than reading the Settings
 * context, so it stays a pure function of props and is reusable for both the headword
 * and the example sentence — matching the codebase's presentational-card convention.
 * The parent (which already knows the setting) decides.
 *
 * Furigana is suppressed (renders `base` bare) when it is off, when there is no
 * reading, or when the reading equals the base text (kana-only words — annotating
 * 「ありがとう」with「ありがとう」is redundant; only checkable when base is a string).
 */
export default function Ruby({ base, reading, furigana, className }: RubyProps) {
  const isRedundant = typeof base === 'string' && reading === base;
  const showRuby = furigana && !!reading && !isRedundant;

  if (!showRuby) {
    return <span className={className}>{base}</span>;
  }

  return (
    <ruby className={className}>
      {base}
      <rt>{reading}</rt>
    </ruby>
  );
}
