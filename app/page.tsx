'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

import CategoryFilter from '@/components/library/CategoryFilter';
import ProgressSummary from '@/components/library/ProgressSummary';
import SearchBar from '@/components/library/SearchBar';
import TrancheRail, { TrancheSelect } from '@/components/library/TrancheRail';
import WordGrid from '@/components/library/WordGrid';
import { useProgress } from '@/lib/context/ProgressContext';
import { useSettings } from '@/lib/context/SettingsContext';
import { getCategories, getTrancheSummaries, getWords } from '@/lib/data';
import { computeProgress } from '@/lib/progress';
import { searchWords } from '@/lib/search';
import type { WordType } from '@/lib/types';

// Cards revealed per page: enough to make a tranche feel browsable once the
// dataset grows beyond the seed, without dumping hundreds of entries at once.
const PAGE_SIZE = 24;

/**
 * Library (home) page — the app's primary surface (TICKET-009). Renders one
 * tranche of the seed vocabulary as a responsive grid of Word Cards, with a
 * tranche progression rail (TICKET-020), a multi-key search box (TICKET-010), a
 * category filter row (TICKET-011), a "Load More" control, a "Showing X of Y
 * words" status line, and a calm empty state.
 *
 * The full word list is held here; the tranche, category, and search filters
 * chain (AND) as pure filters that narrow it before a slice is passed to
 * <WordGrid>. Selected-tranche, query, active-category, and pagination state all
 * live in this (client) component so the filters compose before pagination — the
 * grid always receives a plain subset. The selected tranche is also carried into
 * Practice via the "Start Practice" link's `?tranche=` query.
 */
export default function Home() {
  // Source list: all seed words, already ordered by freq_rank in
  // data/words.json; treat as read-only (shared module instance).
  const allWords = getWords();
  const trancheSummaries = getTrancheSummaries();
  const categories = getCategories();

  const [activeTranche, setActiveTranche] = useState<number>(
    trancheSummaries[0]?.tranche ?? 1,
  );
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<WordType | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Global display preferences — furigana (TICKET-017) and 繁/簡 meaning script
  // (TICKET-018) — forwarded to the grid, which passes them to each card. Practice
  // reads the same context, so the settings stay consistent across both surfaces.
  const { settings } = useSettings();

  // Practice progress (TICKET-021) — practiced-id set + reset, projected over the full
  // word list into overall + per-tranche counts. Memoised on the (stable) word list and
  // the practiced set, so it recomputes only when a word is marked or progress is reset.
  const { practiced, reset } = useProgress();
  const progress = useMemo(
    () => computeProgress(allWords, practiced),
    [allWords, practiced],
  );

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

  // Switching tranche resets pagination but deliberately preserves the active
  // category + search — the user's filters carry across batches (the empty
  // state below is tranche-aware so a filter with no matches reads correctly).
  const handleTrancheChange = (next: number) => {
    setActiveTranche(next);
    setVisibleCount(PAGE_SIZE);
  };

  // Tranche first (narrows most), then category, then search — narrowing the
  // list before pagination (AND semantics). allWords is a stable module
  // reference, so this memoizes on the three filter inputs.
  const filtered = useMemo(() => {
    const byTranche = allWords.filter((w) => w.tranche === activeTranche);
    const byCategory = activeCategory
      ? byTranche.filter((w) => w.type === activeCategory)
      : byTranche;
    return searchWords(byCategory, query);
  }, [allWords, activeTranche, activeCategory, query]);

  // Heading count describes the selected tranche (not the result set), so it
  // reflects the whole batch and updates when the tranche changes.
  const activeSummary =
    trancheSummaries.find((t) => t.tranche === activeTranche) ??
    trancheSummaries[0];
  const trancheTotal = activeSummary?.count ?? 0;
  // Per-tranche progress for the active batch — drives the calm completion cue (AC3).
  const activeProgress = progress.byTranche.get(activeTranche);
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  // The selected tranche always has ≥1 word (getTrancheSummaries only emits
  // non-empty tranches), so an empty `filtered` means the category/search
  // excluded everything within the tranche.
  const isEmpty = filtered.length === 0;
  const hasQuery = query.trim().length > 0;

  // "Start Practice" carries the Library's current scope into /practice. Search
  // text is intentionally excluded — Practice scopes by category/tranche only. The
  // next/link query object percent-encodes the CJK category for us.
  const practiceQuery: Record<string, string> = {
    tranche: String(activeTranche),
  };
  if (activeCategory) practiceQuery.category = activeCategory;

  return (
    <main className="mx-auto w-full max-w-[1280px] px-stack-md py-stack-lg md:px-margin-page">
      <div className="flex flex-col gap-stack-lg lg:flex-row lg:gap-gutter-grid">
        {/* Desktop progression rail — left gutter, hidden below lg. */}
        <TrancheRail
          tranches={trancheSummaries}
          active={activeTranche}
          onChange={handleTrancheChange}
          progressByTranche={progress.byTranche}
          overall={progress.overall}
          onReset={reset}
        />

        {/* Content column — capped at the reading width so the 3-col grid keeps
            its calm proportions even with the rail in the left gutter. */}
        <div className="min-w-0 flex-1 lg:max-w-container-max">
          <div className="flex flex-col gap-stack-md md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-headline-lg text-on-surface">
                Tranche {activeTranche} · {trancheTotal} Essential Words
              </h1>
              {activeProgress?.complete && (
                <p
                  role="status"
                  className="mt-stack-sm text-body-md text-on-surface-variant"
                >
                  なるほど — you’ve practiced all {activeProgress.total} words in Tranche{' '}
                  {activeTranche}.
                </p>
              )}
            </div>
            <Link
              href={{ pathname: '/practice', query: practiceQuery }}
              className="self-start rounded border border-on-surface bg-on-surface px-stack-lg py-stack-md text-body-md text-paper transition-opacity motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 focus-visible:ring-offset-paper md:self-auto"
            >
              Start Practice
            </Link>
          </div>

          {/* Mobile progression summary — the rail carries this on desktop; here it
              sits above the tranche chips, hidden at lg. */}
          <ProgressSummary
            overall={progress.overall}
            onReset={reset}
            className="mt-stack-lg lg:hidden"
          />

          {/* Mobile tranche selector — collapses the rail into a chip row above
              the search box; hidden at lg where the rail takes over. */}
          <TrancheSelect
            tranches={trancheSummaries}
            active={activeTranche}
            onChange={handleTrancheChange}
            progressByTranche={progress.byTranche}
            className="mt-stack-lg"
          />

          <SearchBar
            value={query}
            onChange={handleQueryChange}
            placeholder={`Search Tranche ${activeTranche}…`}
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
              {hasQuery
                ? `No words match “${query}” in Tranche ${activeTranche}. Try a kanji, reading, or Chinese meaning.`
                : `No words in Tranche ${activeTranche} match that filter.`}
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
                    Load more from Tranche {activeTranche}
                  </button>
                )}
                <p className="text-body-md text-on-surface-variant">
                  Showing {visible.length} of {filtered.length} words
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
