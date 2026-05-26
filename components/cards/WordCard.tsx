'use client';

import CategoryChip from '@/components/cards/CategoryChip';
import FalseFriendBadge from '@/components/cards/FalseFriendBadge';
import type { Word } from '@/lib/types';

interface WordCardProps {
  /** The word to present. */
  word: Word;
  /**
   * Show the reading as furigana above the kanji. Default `false` — the card
   * front "tests reading" (PRD §4.1). For now this renders a plain reading-line
   * placeholder; true per-character ruby alignment is TICKET-017.
   */
  showFurigana?: boolean;
  /**
   * Which Chinese script the meaning is shown in: 'tw' (Traditional, default)
   * or 'cn' (Simplified). The library grid (TICKET-009) passes the global
   * script toggle here once that ticket lands.
   */
  script?: 'tw' | 'cn';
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
 * Word Card — the compact artifact-style card used in the Library grid
 * (TICKET-008). Presents one word at a glance: category chip (top-left),
 * false-friend badge (top-right, when applicable), the 表記 centered as the
 * hero in `card-kanji` serif, and a short italic meaning below.
 *
 * Composes CategoryChip + FalseFriendBadge (TICKET-007). Elevation is a 1px
 * border that darkens on hover (DESIGN.md § Elevation & Depth: tonal outlines,
 * not shadows) — the width never changes, so there is no layout shift. The card
 * front shows no furigana by default (PRD §4.1); `showFurigana` exposes a
 * reading-line placeholder for now (full ruby is TICKET-017).
 */
export default function WordCard({
  word,
  showFurigana = false,
  script = 'tw',
  onClick,
  className = '',
}: WordCardProps) {
  const meaning = script === 'cn' ? word.meaning_zh_cn : word.meaning_zh_tw;

  // Surface + flat-elevation outline shared by the interactive and static
  // variants. Border darkens surface-muted -> outline-variant on hover, staying
  // 1px (no layout shift); reduced-motion users skip the colour transition.
  const surface =
    'relative flex flex-col rounded border border-surface-muted bg-paper ' +
    'p-card-padding-mobile md:p-card-padding ' +
    'transition-colors motion-reduce:transition-none hover:border-outline-variant';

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

      {/* Furigana placeholder — plain reading line; real ruby is TICKET-017. */}
      {showFurigana && (
        <p className="mt-stack-md text-center text-ruby-text text-on-surface-variant">
          {word.reading}
        </p>
      )}

      {/* Hero 表記 — text-card-kanji is responsive 36px (mobile) -> 48px (>=768px). */}
      <p
        className={`${showFurigana ? 'mt-stack-sm' : 'mt-stack-lg'} text-center text-card-kanji text-on-surface`}
      >
        {word.word}
      </p>

      {/* Meaning — italic Inter, secondary colour. */}
      <p className="mt-stack-md text-center text-body-md italic text-on-surface-variant">
        {meaning}
      </p>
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
