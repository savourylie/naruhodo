import WordCard from '@/components/cards/WordCard';
import type { Script } from '@/lib/meaning';
import type { Word } from '@/lib/types';

interface WordGridProps {
  /**
   * The words to render, in display order. This is the already paginated /
   * filtered subset — pagination ("Load More") lives in the page (TICKET-009),
   * and search (TICKET-010) / category filter (TICKET-011) narrow the list
   * before it reaches here. The grid is purely presentational: it renders
   * whatever list it is given.
   */
  words: Word[];
  /** When true, each card renders the reading as ruby above the word (TICKET-017). */
  showFurigana?: boolean;
  /** Which Chinese script each card's meaning is shown in (TICKET-018). Default 'tw'. */
  script?: Script;
  /** Extra classes for the grid container (e.g. top spacing from the heading). */
  className?: string;
}

/**
 * Word Library grid — the responsive multi-column layout of Word Cards that is
 * the app's primary browsing surface (TICKET-009). Three columns on desktop
 * (>=1024px), two on tablet (>=640px), one on mobile, with `gutter-grid`
 * (1.5rem) spacing, inside the page's 1024px container.
 *
 * Stateless and presentational: it maps `words` to static (non-interactive)
 * WordCards, forwarding the `showFurigana` and `script` display flags. The library
 * is browsing-only, so cards are not clickable here (flip / detail is a later ticket).
 */
export default function WordGrid({
  words,
  showFurigana = false,
  script = 'tw',
  className = '',
}: WordGridProps) {
  return (
    <div
      className={`grid grid-cols-1 gap-gutter-grid sm:grid-cols-2 lg:grid-cols-3 ${className}`}
    >
      {words.map((word) => (
        <WordCard key={word.id} word={word} showFurigana={showFurigana} script={script} />
      ))}
    </div>
  );
}
