'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';

import FlipCard from '@/components/cards/FlipCard';
import { useProgress } from '@/lib/context/ProgressContext';
import { useSettings } from '@/lib/context/SettingsContext';
import { getWords } from '@/lib/data';
import { cancel, speak, useSpeechAvailable } from '@/lib/tts';
import { WORD_TYPES, categoryMeta, type Word, type WordType } from '@/lib/types';
import { useKeyboard } from '@/lib/useKeyboard';

/**
 * The scoped slice the deck steps through, plus its display label and a stable
 * identity key. `scopeKey` is derived from the *validated* scope (not the raw
 * query string) so equivalent URLs don't needlessly remount and dropped/invalid
 * params never leak into the key — see PracticeDeck's `key`.
 */
interface Scope {
  deck: Word[];
  scopeLabel: string;
  scopeKey: string;
}

/**
 * Parse `?tranche=&category=` into a scoped deck (TICKET-014). Pure and total:
 * unknown / malformed params are silently ignored (never throws), so a hand-typed
 * `?category=garbage` degrades to "no category filter" rather than an error.
 *
 *  - tranche: any integer is honoured (even one absent from the seed, e.g.
 *    `?tranche=2`) — it simply yields an empty deck, which the runner handles. An
 *    empty/whitespace/non-numeric value is ignored (no filter).
 *  - category: kept only if it is one of the canonical WORD_TYPES. `.get()` returns
 *    the already-URL-decoded value, so the CJK arrives as e.g. 漢語. The
 *    `as readonly string[]` cast is needed because WORD_TYPES.includes() is typed
 *    to accept only `WordType` under strict TS.
 *
 * Filtering mirrors the Library's AND semantics (app/page.tsx) and preserves the
 * freq_rank order getWords() already returns — that order *is* the deck order.
 */
function deriveScope(params: ReadonlyURLSearchParams): Scope {
  const trancheParam = params.get('tranche');
  const parsedTranche =
    trancheParam !== null && trancheParam.trim() !== '' ? Number(trancheParam) : NaN;
  const tranche = Number.isInteger(parsedTranche) ? parsedTranche : null;

  const categoryParam = params.get('category');
  const category: WordType | null =
    categoryParam && (WORD_TYPES as readonly string[]).includes(categoryParam)
      ? (categoryParam as WordType)
      : null;

  let deck = getWords();
  if (tranche !== null) deck = deck.filter((w) => w.tranche === tranche);
  if (category !== null) deck = deck.filter((w) => w.type === category);

  const parts: string[] = [];
  if (tranche !== null) parts.push(`Tranche ${tranche}`);
  if (category !== null) parts.push(categoryMeta[category].label);
  const scopeLabel = parts.length > 0 ? parts.join(' · ') : 'All words';

  const scopeKey = `${tranche ?? 'all'}|${category ?? 'all'}`;

  return { deck, scopeLabel, scopeKey };
}

/**
 * Practice deck (TICKET-014) — the full-screen stage that walks one FlipCard at a
 * time through a category/tranche-scoped slice (PRD §4.5).
 *
 * This outer component only reads the URL scope and hands it down: the stateful
 * `DeckRunner` is remounted via `key={scopeKey}` whenever the scope changes, which
 * resets the position/flip to a clean start for free (no stale-frame useEffect) and
 * also sidesteps any "index now out of range" case when entering a smaller deck.
 *
 * `useSearchParams()` is the reason app/practice/page.tsx wraps this in <Suspense>:
 * under `output: 'export'` an un-suspended reader fails `next build`.
 */
export default function PracticeDeck() {
  const params = useSearchParams();
  const { deck, scopeLabel, scopeKey } = useMemo(() => deriveScope(params), [params]);

  return <DeckRunner key={scopeKey} deck={deck} scopeLabel={scopeLabel} />;
}

interface DeckRunnerProps {
  /** The scoped slice to step through (already freq_rank-ordered). */
  deck: Word[];
  /** Human label for the current scope, e.g. "Tranche 1 · 漢語". */
  scopeLabel: string;
}

/**
 * Owns the live deck state (current index + flip) and renders the stage. Mounted
 * fresh per scope (see PracticeDeck), so `index`/`flipped` always start clean.
 *
 * Keyboard control (Space = flip, ←/→ = prev/next, Esc = exit) is wired via
 * useKeyboard (TICKET-015): one document listener, scoped to this mount and torn
 * down on unmount. Space is prevent-defaulted so it can't scroll the page and so a
 * focused control's native Space-activation is superseded (flip always wins); Enter
 * is left unbound, so it still natively activates a focused <button>.
 */
function DeckRunner({ deck, scopeLabel }: DeckRunnerProps) {
  const router = useRouter();
  const [orderedDeck, setOrderedDeck] = useState(deck);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  // Furigana preference set in the Library (TopNav) applies here too — same context.
  const { settings } = useSettings();
  const speechAvailable = useSpeechAvailable();
  const count = orderedDeck.length;

  // Practice progress (TICKET-021). "Practiced" = viewed: mark the current card seen
  // whenever it becomes current — the first card on mount (you saw it) and after every
  // Prev/Next step. Declared above the empty-state early return so the hook is called
  // unconditionally (Rules of Hooks), like useKeyboard below; the body no-ops for an
  // empty deck via the null guard. Mark-on-view (not on-flip) matches AC2 "seen/
  // practiced" and needs no change to FlipCard's controlled flip contract.
  const { markPracticed } = useProgress();
  const currentId = count > 0 ? orderedDeck[index].id : null;
  useEffect(() => {
    if (currentId !== null) markPracticed(currentId);
  }, [currentId, markPracticed]);

  useEffect(() => {
    if (!autoSpeak || !speechAvailable || count === 0) return;
    speak(orderedDeck[index].reading);
    return () => cancel();
  }, [autoSpeak, count, index, orderedDeck, speechAvailable]);

  // Defined above the empty-state early return so the keyboard hook below can be
  // called UNCONDITIONALLY (Rules of Hooks). These touch only index/count/setters —
  // never `current`/`atStart`/`atEnd`, which stay below the early return.
  const flip = () => setFlipped((f) => !f);
  // Moving to another card always shows its front (AC3) — reset the flip on every
  // step. The bounds guards (plus the disabled buttons below) keep the index in range,
  // so ← at the start and → at the end are inert: clamping that matches the Prev/Next
  // buttons exactly (AC2).
  const goPrev = () => {
    if (index > 0) {
      setIndex((i) => i - 1);
      setFlipped(false);
    }
  };
  const goNext = () => {
    if (index < count - 1) {
      setIndex((i) => i + 1);
      setFlipped(false);
    }
  };
  const shuffleDeck = () => {
    setOrderedDeck((currentDeck) => {
      const next = [...currentDeck];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    setIndex(0);
    setFlipped(false);
  };

  // Deck keyboard controls (TICKET-015). ' ' is Space. Bound only while this deck is
  // mounted; Esc returns to the Library — the same destination as the visible Back
  // link below. Declared before any early return so the hook order stays stable.
  useKeyboard({
    ArrowLeft: goPrev,
    ArrowRight: goNext,
    ' ': flip,
    Escape: () => router.push('/'),
  });

  // The only way out of Practice (TopNav is hidden on /practice), so it's shared by
  // the empty state and the live stage. Title-case per the front mockup — unlike the
  // label-caps deck controls below.
  const backLink = (
    <Link
      href="/"
      className="text-body-md text-on-surface-variant transition-colors motion-reduce:transition-none hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      ← Back to Library
    </Link>
  );

  // Empty scope (e.g. a category absent from the seed, or ?tranche=2): there is no
  // card to show, so drop the counter entirely (never "0 / 0") and keep an exit.
  if (count === 0) {
    return (
      <main className="flex min-h-[100svh] flex-col">
        <header className="flex items-start justify-between px-stack-md md:px-margin-page py-stack-lg">
          {backLink}
          <span className="text-label-caps text-on-surface-variant">{scopeLabel}</span>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center px-stack-md md:px-margin-page text-center">
          <p role="status" className="text-headline-lg text-on-surface">
            No cards in this scope.
          </p>
          <p className="mt-stack-md text-body-md text-on-surface-variant">
            Try a different category or tranche.
          </p>
        </div>
      </main>
    );
  }

  const current = orderedDeck[index];
  const atStart = index === 0;
  const atEnd = index === count - 1;

  // Shared styling for the two quiet, text-only deck-nav buttons.
  const navButton =
    'text-label-caps text-on-surface-variant transition-colors motion-reduce:transition-none ' +
    'hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 ' +
    'focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper ' +
    'disabled:pointer-events-none disabled:opacity-40';

  return (
    <main className="flex min-h-[100svh] flex-col">
      {/* Minimal chrome: exit (left); scope label + position counter (right). */}
      <header className="flex flex-wrap items-start justify-between gap-stack-md px-stack-md md:px-margin-page py-stack-lg">
        {backLink}
        <div className="flex flex-col items-end">
          <span className="text-label-caps text-on-surface-variant">{scopeLabel}</span>
          {/* aria-live: announce the new position after Previous/Next. */}
          <p aria-live="polite" className="text-body-md text-on-surface-variant">
            <span className="text-headline-lg text-on-surface">{index + 1}</span> / {count}
          </p>
        </div>
        <div className="flex basis-full flex-wrap justify-end gap-stack-sm">
          <button
            type="button"
            onClick={() => setAutoSpeak((value) => !value)}
            disabled={!speechAvailable}
            aria-pressed={autoSpeak}
            className={
              'rounded-full border px-stack-md py-stack-sm text-label-caps transition-colors ' +
              'motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 ' +
              'focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper ' +
              'disabled:pointer-events-none disabled:opacity-40 ' +
              (autoSpeak
                ? 'border-on-surface bg-on-surface text-paper'
                : 'border-surface-muted text-on-surface-variant hover:border-outline-variant hover:text-on-surface')
            }
          >
            Auto audio
          </button>
          <button
            type="button"
            onClick={shuffleDeck}
            className="rounded-full border border-surface-muted px-stack-md py-stack-sm text-label-caps text-on-surface-variant transition-colors motion-reduce:transition-none hover:border-outline-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            Shuffle
          </button>
        </div>
      </header>

      {/* The card is the stage; the rest is deliberately quiet around it. */}
      <div className="flex flex-1 flex-col items-center justify-center gap-stack-lg px-stack-md md:px-margin-page">
        <div className="w-full max-w-[600px]">
          <FlipCard
            word={current}
            flipped={flipped}
            onFlip={flip}
            showFurigana={settings.showFurigana}
            script={settings.meaningScript}
          />
        </div>

        {/* Explicit flip affordance (the card itself also flips on click). Filled
            charcoal = primary, matching the active filter chip / Start Practice CTA.
            aria-pressed mirrors FlipCard's own state so it's exposed whichever
            control the user activates. text-label-caps renders this "FLIP CARD". */}
        <button
          type="button"
          onClick={flip}
          aria-pressed={flipped}
          className="rounded border border-on-surface bg-on-surface px-stack-lg py-stack-md text-label-caps text-paper transition-opacity motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          Flip card
        </button>

        {/* Deck navigation — disabled (not hidden) at the ends so the controls stay
            put. Aligned to the card's edges via the shared max width. */}
        <div className="flex w-full max-w-[600px] items-center justify-between">
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            aria-label="Previous word"
            className={navButton}
          >
            ← Previous word
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={atEnd}
            aria-label="Next word"
            className={navButton}
          >
            Next word →
          </button>
        </div>
      </div>

      {/* Subtle keyboard legend (TICKET-015) — decorative, so hidden from assistive
          tech: the controls are real <button>s with their own labels and the counter
          is announced via aria-live. text-label-caps uppercases the text, so the
          source casing here is for readability only. */}
      <footer
        aria-hidden="true"
        className="px-stack-md md:px-margin-page pb-stack-lg text-center text-label-caps text-on-surface-variant opacity-40"
      >
        Space — Flip · ← Prev · → Next · Esc — Exit
      </footer>
    </main>
  );
}
