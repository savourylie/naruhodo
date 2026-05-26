'use client';

import { useMemo, useState } from 'react';

import SearchBar from '@/components/library/SearchBar';
import WordGrid from '@/components/library/WordGrid';
import { getTranches, getWords } from '@/lib/data';
import { searchWords } from '@/lib/search';

// Cards revealed per page: start at 9 (a 3x3 block on desktop) and grow by 9 on
// each "Load More" — matches the "Showing 9 of N" Word Library mockup.
const PAGE_SIZE = 9;

/**
 * Library (home) page — the app's primary surface (TICKET-009). Renders the
 * seed vocabulary as a responsive grid of Word Cards under a tranche heading,
 * with a multi-key search box (TICKET-010), a "Load More" control, a
 * "Showing X of Y words" status line, and a calm empty state for no matches.
 *
 * The full word list is held here; search (TICKET-010) narrows it before a
 * slice is passed to <WordGrid>, and query + pagination state live in this
 * (client) component. The category filter (TICKET-011) will chain in as another
 * pure filter before pagination, so the grid keeps receiving a plain subset.
 */
export default function Home() {
  // Source list: the full tranche. Already ordered by freq_rank in
  // data/words.json; treat as read-only (shared module instance).
  const allWords = getWords();
  const tranche = getTranches()[0] ?? 1;

  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Reset pagination on every query change so clearing the box returns to a
  // clean first page rather than an inflated slice left over from prior "Load
  // More"s. Batched in one handler — a useEffect reset would paint a stale
  // slice for a frame first.
  const handleQueryChange = (next: string) => {
    setQuery(next);
    setVisibleCount(PAGE_SIZE);
  };

  // Search narrows the list before pagination. allWords is a stable module
  // reference, so this memoizes effectively on `query`. The category filter
  // (TICKET-011) will chain in here as another pure filter.
  const filtered = useMemo(() => searchWords(allWords, query), [allWords, query]);

  // Heading count describes the tranche, not the result set, so it stays full.
  const trancheTotal = allWords.length;
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  // A non-empty trimmed query that matched nothing (the tranche itself is never
  // empty, so an empty `filtered` can only mean "search found no matches").
  const isEmpty = filtered.length === 0;

  return (
    <main className="mx-auto max-w-container-max px-margin-page py-stack-lg">
      <h1 className="text-headline-lg text-on-surface">
        Tranche {tranche} · {trancheTotal} Essential Words
      </h1>

      <SearchBar
        value={query}
        onChange={handleQueryChange}
        placeholder={`Search Tranche ${tranche}…`}
        className="mt-stack-lg"
      />

      {isEmpty ? (
        <p
          role="status"
          className="mt-stack-lg text-center text-body-md text-on-surface-variant"
        >
          No words match “{query}”. Try a kanji, reading, or Chinese meaning.
        </p>
      ) : (
        <>
          <WordGrid words={visible} className="mt-stack-lg" />

          <div className="mt-stack-lg flex flex-col items-center gap-stack-md">
            {hasMore && (
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(count + PAGE_SIZE, filtered.length),
                  )
                }
                className="rounded border border-surface-muted px-stack-lg py-stack-md text-body-md text-on-surface transition-colors motion-reduce:transition-none hover:border-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                Load more from Tranche {tranche}
              </button>
            )}
            <p className="text-body-md text-on-surface-variant">
              Showing {visible.length} of {filtered.length} words
            </p>
          </div>
        </>
      )}
    </main>
  );
}
