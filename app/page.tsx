'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

import CategoryFilter from '@/components/library/CategoryFilter';
import SearchBar from '@/components/library/SearchBar';
import WordGrid from '@/components/library/WordGrid';
import { useSettings } from '@/lib/context/SettingsContext';
import { getCategories, getTranches, getWords } from '@/lib/data';
import { searchWords } from '@/lib/search';
import type { WordType } from '@/lib/types';

// Cards revealed per page: start at 9 (a 3x3 block on desktop) and grow by 9 on
// each "Load More" — matches the "Showing 9 of N" Word Library mockup.
const PAGE_SIZE = 9;

/**
 * Library (home) page — the app's primary surface (TICKET-009). Renders the
 * seed vocabulary as a responsive grid of Word Cards under a tranche heading,
 * with a multi-key search box (TICKET-010), a category filter row (TICKET-011),
 * a "Load More" control, a "Showing X of Y words" status line, and a calm empty
 * state for no matches.
 *
 * The full word list is held here; the category filter and search chain as pure
 * filters that narrow it before a slice is passed to <WordGrid>. Query,
 * active-category, and pagination state all live in this (client) component so
 * the two filters compose (AND) before pagination — the grid always receives a
 * plain subset.
 */
export default function Home() {
  // Source list: the full tranche. Already ordered by freq_rank in
  // data/words.json; treat as read-only (shared module instance).
  const allWords = getWords();
  const tranche = getTranches()[0] ?? 1;
  const categories = getCategories();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<WordType | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Global display preferences — furigana (TICKET-017) and 繁/簡 meaning script
  // (TICKET-018) — forwarded to the grid, which passes them to each card. Practice
  // reads the same context, so the settings stay consistent across both surfaces.
  const { settings } = useSettings();

  // Reset pagination on every query change so clearing the box returns to a
  // clean first page rather than an inflated slice left over from prior "Load
  // More"s. Batched in one handler — a useEffect reset would paint a stale
  // slice for a frame first.
  const handleQueryChange = (next: string) => {
    setQuery(next);
    setVisibleCount(PAGE_SIZE);
  };

  // Same pagination reset as search: switching category restarts at a clean
  // first page (null = the "ALL" chip, i.e. no category filter).
  const handleCategoryChange = (next: WordType | null) => {
    setActiveCategory(next);
    setVisibleCount(PAGE_SIZE);
  };

  // Category filter then search, narrowing the list before pagination (AND
  // semantics — order is irrelevant). allWords is a stable module reference, so
  // this memoizes on `query` + `activeCategory`.
  const filtered = useMemo(() => {
    const byCategory = activeCategory
      ? allWords.filter((w) => w.type === activeCategory)
      : allWords;
    return searchWords(byCategory, query);
  }, [allWords, query, activeCategory]);

  // Heading count describes the tranche, not the result set, so it stays full.
  const trancheTotal = allWords.length;
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  // A non-empty trimmed query that matched nothing (the tranche itself is never
  // empty, so an empty `filtered` can only mean "search found no matches").
  const isEmpty = filtered.length === 0;

  // "Start Practice" carries the Library's current scope into /practice. Search
  // text is intentionally excluded — Practice scopes by category/tranche only. The
  // next/link query object percent-encodes the CJK category for us.
  const practiceQuery: Record<string, string> = { tranche: String(tranche) };
  if (activeCategory) practiceQuery.category = activeCategory;

  return (
    <main className="mx-auto max-w-container-max px-margin-page py-stack-lg">
      <div className="flex flex-col gap-stack-md md:flex-row md:items-center md:justify-between">
        <h1 className="text-headline-lg text-on-surface">
          Tranche {tranche} · {trancheTotal} Essential Words
        </h1>
        <Link
          href={{ pathname: '/practice', query: practiceQuery }}
          className="self-start rounded border border-on-surface bg-on-surface px-stack-lg py-stack-md text-body-md text-paper transition-opacity motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper md:self-auto"
        >
          Start Practice
        </Link>
      </div>

      <SearchBar
        value={query}
        onChange={handleQueryChange}
        placeholder={`Search Tranche ${tranche}…`}
        className="mt-stack-lg"
      />

      {/* Filter row sits beneath the search bar and outside the empty/grid
          branch below, so the chips stay visible (and clearable) even when a
          search within the active category returns no matches. */}
      <CategoryFilter
        categories={categories}
        active={activeCategory}
        onChange={handleCategoryChange}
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
          <WordGrid
            words={visible}
            showFurigana={settings.showFurigana}
            script={settings.meaningScript}
            className="mt-stack-lg"
          />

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
