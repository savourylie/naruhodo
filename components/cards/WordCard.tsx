'use client';

import CategoryChip from '@/components/cards/CategoryChip';
import FalseFriendBadge from '@/components/cards/FalseFriendBadge';
import Ruby from '@/components/common/Ruby';
import SynonymChips from '@/components/common/SynonymChips';
import { meaningFor, type Script } from '@/lib/meaning';
import type { Word } from '@/lib/types';

interface WordCardProps {
  /** The word to present. */
  word: Word;
  /**
   * Show the reading as ruby (furigana) above the kanji. Default `false` — the card
   * front "tests reading" (PRD §4.1). Whole-word ruby (full reading over full word);
   * per-kanji mora alignment is deferred (see Ruby).
   */
  showFurigana?: boolean;
  /**
   * Which Chinese script the meaning is shown in: 'tw' (Traditional, default) or
   * 'cn' (Simplified). The Library grid forwards the global 繁/簡 toggle here
   * (TICKET-018).
   */
  script?: Script;
  /**
   * Optional select handler — the grid decides what a click does (open detail /
   * flip). When provided, the whole card becomes a focusable, keyboard-
   * activatable button; when omitted the card is a plain static article.
   */
  onClick?: () => void;
  /** Extra classes for the parent (e.g. grid sizing). */
  className?: string;
}

/**
 * Word Card — the artifact-style card used in the Library grid. Presents one
 * word as a compact learning entry: metadata, 表記, reading, meaning, example,
 * and synonym chips.
 *
 * Composes CategoryChip + FalseFriendBadge (TICKET-007). Elevation is a 1px
 * border that darkens on hover (DESIGN.md § Elevation & Depth: tonal outlines,
 * not shadows) — the width never changes, so there is no layout shift. The card
 * front shows no furigana by default (PRD §4.1); `showFurigana` renders the reading
 * as ruby above the 表記 (TICKET-017).
 */
export default function WordCard({
  word,
  showFurigana = false,
  script = 'tw',
  onClick,
  className = '',
}: WordCardProps) {
  const meaning = meaningFor(word, script);

  // Surface + flat-elevation outline shared by the interactive and static
  // variants. Border darkens surface-muted -> outline-variant on hover, staying
  // 1px (no layout shift); a near-imperceptible tinted ambient shadow lifts the
  // card on hover for tactile feedback (DESIGN.md § Elevation & Depth) — box-shadow,
  // so still shift-free. Reduced-motion users skip the colour/shadow transition.
  const surface =
    'relative flex flex-col rounded border border-surface-muted bg-paper ' +
    'p-card-padding-mobile md:p-card-padding ' +
    'transition-[border-color,box-shadow] motion-reduce:transition-none ' +
    'hover:border-outline-variant hover:shadow-[0_2px_8px_rgba(31,27,23,0.06)]';

  const content = (
    <>
      {/* Chip sits top-left at the padding edge. `self-start` keeps its
          intrinsic pill width — otherwise the flex column blockifies the
          inline-flex chip and `align-items: stretch` would span it full-width. */}
      <CategoryChip type={word.type} className="self-start" />

      {/* Badge overlays top-right, aligned to the same padding edge as the chip. */}
      {word.is_false_friend && (
        <FalseFriendBadge className="absolute right-card-padding-mobile top-card-padding-mobile md:right-card-padding md:top-card-padding" />
      )}

      {/* Hero 表記 with optional furigana above it (TICKET-017). Ruby renders the
          reading in <rt> above the word when the toggle is on, else the bare word;
          the <p> carries the sizing/centering so the 表記 looks identical either way. */}
      <p className="mt-stack-md text-center text-card-kanji text-on-surface">
        <Ruby base={word.word} reading={word.reading} furigana={showFurigana} />
      </p>

      <p className="mt-stack-sm text-center font-serif text-body-md text-on-surface-variant">
        {word.reading} · {word.pos}
      </p>

      <p className="mt-stack-md text-center text-body-lg font-semibold text-on-surface">
        {meaning}
      </p>

      <div className="mt-stack-md border-l-4 border-outline-variant pl-stack-md text-left">
        <p className="font-serif text-body-md text-on-surface">{word.example.ja}</p>
        <p className="mt-1 text-body-md text-on-surface-variant">{word.example.zh}</p>
      </div>

      {word.is_false_friend && word.note && (
        <p className="mt-stack-md text-body-md text-warning-red">{word.note}</p>
      )}

      <SynonymChips
        synonyms={word.synonyms}
        script={script}
        compact
        className="mt-stack-md"
      />
    </>
  );

  // Interactive variant: a real <button> gets Enter/Space activation and focus
  // for free. Focus ring is a 2px box-shadow ring (no layout shift), matching
  // DESIGN.md's "crisp 2px border of primary colour".
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${surface} w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${className}`}
      >
        {content}
      </button>
    );
  }

  return <article className={`${surface} ${className}`}>{content}</article>;
}
