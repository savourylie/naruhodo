'use client';

import { useState } from 'react';

import WordGrid from '@/components/library/WordGrid';
import { getTranches, getWords } from '@/lib/data';

// Cards revealed per page: start at 9 (a 3x3 block on desktop) and grow by 9 on
// each "Load More" — matches the "Showing 9 of N" Word Library mockup.
const PAGE_SIZE = 9;

/**
 * Library (home) page — the app's primary surface (TICKET-009). Renders the
 * seed vocabulary as a responsive grid of Word Cards under a tranche heading,
 * with a "Load More" control and a "Showing X of Y words" status line.
 *
 * The full word list is held here and a slice is passed to <WordGrid>;
 * pagination state lives in this (client) component. Search (TICKET-010) and
 * category filter (TICKET-011) will layer on top by narrowing the source list
 * before it is paginated, so the grid keeps receiving a plain subset.
 */
export default function Home() {
  // Source list: the full (currently unfiltered) tranche. Already ordered by
  // freq_rank in data/words.json; treat as read-only (shared module instance).
  const allWords = getWords();
  const tranche = getTranches()[0] ?? 1;

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const total = allWords.length;
  const visible = allWords.slice(0, visibleCount);
  const hasMore = visibleCount < total;

  return (
    <main className="mx-auto max-w-container-max px-margin-page py-stack-lg">
      <h1 className="text-headline-lg text-on-surface">
        Tranche {tranche} · {total} Essential Words
      </h1>

      <WordGrid words={visible} className="mt-stack-lg" />

      <div className="mt-stack-lg flex flex-col items-center gap-stack-md">
        {hasMore && (
          <button
            type="button"
            onClick={() =>
              setVisibleCount((count) => Math.min(count + PAGE_SIZE, total))
            }
            className="rounded border border-surface-muted px-stack-lg py-stack-md text-body-md text-on-surface transition-colors motion-reduce:transition-none hover:border-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            Load more from Tranche {tranche}
          </button>
        )}
        <p className="text-body-md text-on-surface-variant">
          Showing {visible.length} of {total} words
        </p>
      </div>
    </main>
  );
}
