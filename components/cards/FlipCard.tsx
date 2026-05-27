'use client';

import { Fragment, type ReactNode } from 'react';

import CategoryChip from '@/components/cards/CategoryChip';
import FalseFriendBadge from '@/components/cards/FalseFriendBadge';
import Ruby from '@/components/common/Ruby';
import { meaningFor, type Script } from '@/lib/meaning';
import type { Word } from '@/lib/types';

interface FlipCardProps {
  /** The word to present. */
  word: Word;
  /**
   * Controlled flip state — `true` shows the back (the answer). The parent owns it
   * so the Practice page / keyboard controls (TICKET-014 / 015) can drive the deck.
   */
  flipped: boolean;
  /** Toggle handler, fired on click / Enter / Space. */
  onFlip: () => void;
  /**
   * Show furigana (ruby) when on. Renders the reading above the front 表記 and over
   * the target word inside the example sentence; default `false` keeps the front bare
   * (PRD §4.1 "guess the reading"). The back's reading line is always shown regardless.
   */
  showFurigana?: boolean;
  /**
   * Which Chinese script the meaning is shown in: 'tw' (Traditional, default) or 'cn'.
   * The Practice deck forwards the global 繁/簡 toggle here (TICKET-018).
   */
  script?: Script;
  /** Extra classes for the parent (sizing / placement). */
  className?: string;
}

/**
 * Bold + subtly underline the target word wherever it appears verbatim in the example
 * sentence; render the sentence unchanged if it doesn't appear (e.g. a conjugated
 * form). Mirrors the mockup ("Japanese ... with the target word emphasized") while
 * degrading gracefully — never throws, never partially matches.
 *
 * When `reading` is supplied (furigana on, TICKET-017), the emphasised target also
 * gets ruby with that reading — annotating only the target word (the one token whose
 * reading we know precisely), not the whole sentence. Other kanji stay bare.
 */
function emphasizeTarget(sentence: string, target: string, reading?: string): ReactNode {
  if (!target || !sentence.includes(target)) return sentence;
  const parts = sentence.split(target);
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 && (
        <strong className="font-semibold underline decoration-outline-variant underline-offset-4">
          {reading ? <Ruby base={target} reading={reading} furigana /> : target}
        </strong>
      )}
    </Fragment>
  ));
}

/** Heroicons v2 `arrow-path` (MIT) — the faint "flip" affordance on the front. */
function FlipGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
    </svg>
  );
}

/** Heroicons v2 `speaker-wave` (MIT) — placeholder icon for the audio slot. */
function SpeakerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
    </svg>
  );
}

/**
 * Flip Card — the full-size card at the heart of Practice Mode (TICKET-013).
 *
 * Front shows ONLY the 表記 (PRD §4.1 "guess the reading"); the back reveals the
 * answer — laid out to match docs/design-system/naruhodo_practice_mode_back: a
 * category chip + false-friend badge across the top, then a centered column of
 * reading → audio slot → divider → meaning, then (for false friends) a warning-red
 * note callout, then the example sentence in a left-ruled box. The mockup's romaji,
 * English gloss, JLPT label and Again/Good grading are intentionally excluded.
 *
 * The whole card is a real <button>, so click + Enter/Space flip for free. `flipped`
 * is controlled by the parent. Composes CategoryChip + FalseFriendBadge (TICKET-007).
 *
 * Flip mechanic: a CSS 3D rotateY on the inner element, faces absolutely positioned
 * with `backface-visibility: hidden`. Because both faces are absolute, the box would
 * collapse — so the (taller) back content is also rendered once more as an in-flow,
 * invisible "height sizer". The box is therefore always sized to the back: no layout
 * jump between states and the back is never clipped. Reduced-motion users get an
 * instant, correct-face swap via `motion-reduce:transition-none` (TICKET-025 polishes).
 */
export default function FlipCard({
  word,
  flipped,
  onFlip,
  showFurigana = false,
  script = 'tw',
  className = '',
}: FlipCardProps) {
  const meaning = meaningFor(word, script);

  // Border + paper surface + responsive padding, shared by both faces and the sizer.
  const faceSurface =
    'rounded border border-surface-muted bg-paper p-card-padding-mobile md:p-card-padding';

  // The back content. Authored once and rendered twice (invisible height-sizer +
  // the real visible back face) so the two can never drift out of sync.
  const backContent = (
    <>
      {/* Top row: category chip (left) + false-friend badge (right), matching the
          mockup and the library card's chip/badge placement. */}
      <div className="flex items-start justify-between gap-stack-md">
        <CategoryChip type={word.type} lang="ja" />
        {word.is_false_friend && <FalseFriendBadge showLabel lang="ja" />}
      </div>

      {/* Centered answer block: reading → audio slot → divider → meaning. */}
      <div className="mt-stack-lg flex flex-col items-center text-center">
        {/* Reading (the "answer") — serif. */}
        <p className="text-japanese-reading text-on-surface">{word.reading}</p>

        {/* Audio slot — a non-interactive placeholder (a real nested <button> would be
            invalid inside the card button). TICKET-019 promotes this to a control. */}
        <span
          role="img"
          aria-label="Play audio (coming soon)"
          className="mt-stack-md inline-flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant"
        >
          <SpeakerIcon />
        </span>

        {/* Short centered divider. */}
        <hr className="mt-stack-lg w-16 border-t border-outline-variant" />

        {/* Chinese meaning — script-aware. */}
        <p className="mt-stack-lg text-body-lg font-semibold text-on-surface">{meaning}</p>
      </div>

      {/* False-friend note — warning-red callout, between meaning and example per the
          mockup. The tint uses `color-mix` because the var()-based tokens don't support
          Tailwind slash-opacity (see CategoryChip). The note is ⚠️-prefixed by the data
          contract (lib/types.ts), so no extra icon is injected. */}
      {word.is_false_friend && word.note && (
        <div
          role="note"
          className="mt-stack-lg rounded border-l-4 border-warning-red p-stack-md text-left text-body-md"
          style={{
            color: 'var(--color-warning-red)',
            backgroundColor: 'color-mix(in srgb, var(--color-warning-red) 12%, transparent)',
          }}
        >
          {word.note}
        </div>
      )}

      {/* Example sentence — Japanese in serif (target word emphasised), Chinese in sans
          below, in a left-ruled box (DESIGN.md § Components > Example Sentences). */}
      <div className="mt-stack-lg border-l-4 border-outline-variant pl-stack-md text-left">
        <p className="text-japanese-reading text-on-surface">
          {emphasizeTarget(word.example.ja, word.word, showFurigana ? word.reading : undefined)}
        </p>
        <p className="mt-stack-sm font-sans text-body-md text-on-surface-variant">
          {word.example.zh}
        </p>
      </div>
    </>
  );

  return (
    <button
      type="button"
      onClick={onFlip}
      aria-pressed={flipped}
      aria-label={
        flipped ? `Hide answer for ${word.word}` : `Reveal reading and meaning for ${word.word}`
      }
      className={
        'relative block w-full cursor-pointer rounded text-left [perspective:1200px] ' +
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface ' +
        `focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${className}`
      }
    >
      {/* Rotating 3D context. Its height comes from the in-flow sizer; the two faces
          are absolutely positioned on top, so the box never changes size. */}
      <div
        className={
          'relative [transform-style:preserve-3d] ' +
          'transition-transform duration-500 ease-in-out motion-reduce:transition-none ' +
          (flipped ? '[transform:rotateY(180deg)]' : '')
        }
      >
        {/* Height sizer: back content in normal flow, painted invisibly and hidden
            from assistive tech. It alone gives the box its (back-sized) height. */}
        <div aria-hidden="true" className={`pointer-events-none invisible flex flex-col ${faceSurface}`}>
          {backContent}
        </div>

        {/* FRONT — only the word, centered, with a faint flip affordance bottom-right. */}
        <div
          aria-hidden={flipped}
          className={`absolute inset-0 flex flex-col items-center justify-center [backface-visibility:hidden] ${faceSurface}`}
        >
          <span className="text-center text-card-kanji text-on-surface">
            <Ruby base={word.word} reading={word.reading} furigana={showFurigana} />
          </span>
          <span
            aria-hidden="true"
            className="absolute bottom-card-padding-mobile right-card-padding-mobile text-on-surface-variant opacity-40 md:bottom-card-padding md:right-card-padding"
          >
            <FlipGlyph />
          </span>
        </div>

        {/* BACK — pre-rotated; the real, readable answer. */}
        <div
          aria-hidden={!flipped}
          className={`absolute inset-0 flex flex-col [backface-visibility:hidden] [transform:rotateY(180deg)] ${faceSurface}`}
        >
          {backContent}
        </div>
      </div>
    </button>
  );
}
