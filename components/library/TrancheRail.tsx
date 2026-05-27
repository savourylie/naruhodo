'use client';

import type { TrancheSummary } from '@/lib/types';

interface TrancheRailProps {
  /**
   * Tranche summaries from `getTrancheSummaries()` (lib/data.ts), ascending —
   * each carries the count, freq_rank range, and level label the rail draws.
   */
  tranches: TrancheSummary[];
  /** Currently selected tranche number. */
  active: number;
  /** Called with the chosen tranche number. */
  onChange: (tranche: number) => void;
  /** Extra classes for the wrapper (e.g. top spacing on mobile). */
  className?: string;
}

// Focus ring shared with every other interactive control (CategoryFilter,
// Load-More button, WordCard) so focus styling stays consistent app-wide.
const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-paper';

// Monochrome selection treatment — the same charcoal-fill / quiet-outline move
// CategoryFilter uses for its active/inactive chips. Deliberately NOT the
// mockup's red accent bar: warning-red is reserved for false-friend warnings,
// so reusing it here would overload a semantic colour (see TICKET-020 plan).
const itemActive = 'border-on-surface bg-on-surface text-paper';
const itemInactive =
  'border-surface-muted bg-paper text-on-surface-variant ' +
  'hover:border-outline-variant hover:text-on-surface';

/** Two-line label shared by the rail (vertical) and the mobile chips. */
function TrancheLabel({
  summary,
  isActive,
}: {
  summary: TrancheSummary;
  isActive: boolean;
}) {
  return (
    <>
      <span className="block text-body-md font-medium">
        Tranche {summary.tranche}
      </span>
      <span
        className={`mt-stack-sm block text-label-caps ${
          isActive ? 'text-paper' : 'text-on-surface-variant'
        }`}
      >
        {summary.rangeStart}–{summary.rangeEnd} · {summary.level}
      </span>
    </>
  );
}

/**
 * Tranche progression rail (TICKET-020) — the desktop presentation. A quiet
 * left column listing each tranche present in the data with its numeric range
 * and level label; the active tranche is emphasised with a charcoal fill. Hidden
 * below `lg`, where <TrancheSelect> (the mobile chip row) takes over.
 *
 * Presentational only — selection state lives in app/page.tsx (lifted so the
 * tranche filter composes with category + search before pagination). Rows are
 * real <button>s inside a <nav>/<ul role="list">, so they get Enter/Space and
 * focus for free; the active row carries aria-current. Renders whatever tranches
 * exist (the seed has just one), per the ticket.
 */
export default function TrancheRail({
  tranches,
  active,
  onChange,
  className = '',
}: TrancheRailProps) {
  return (
    <nav
      aria-label="Select tranche"
      className={`hidden lg:block lg:w-56 lg:shrink-0 ${className}`}
    >
      <p className="mb-stack-md text-label-caps text-on-surface-variant">
        Tranches
      </p>
      <ul role="list" className="flex flex-col gap-stack-sm">
        {tranches.map((t) => {
          const isActive = t.tranche === active;
          return (
            <li key={t.tranche}>
              <button
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => onChange(t.tranche)}
                className={
                  'block w-full rounded-lg border px-stack-md py-stack-md text-left ' +
                  'transition-colors motion-reduce:transition-none ' +
                  `${focusRing} ${isActive ? itemActive : itemInactive}`
                }
              >
                <TrancheLabel summary={t} isActive={isActive} />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Mobile counterpart to <TrancheRail> (TICKET-020 AC4) — a wrapping segmented
 * chip row that collapses the rail into an accessible control above the grid.
 * Shown only below `lg`. Mirrors CategoryFilter's chip pattern (role="group" of
 * aria-pressed toggle <button>s) so the mobile filter stack — search → tranche →
 * category — reads as one cohesive control set.
 */
export function TrancheSelect({
  tranches,
  active,
  onChange,
  className = '',
}: TrancheRailProps) {
  return (
    <div
      role="group"
      aria-label="Select tranche"
      className={`flex flex-wrap gap-stack-sm lg:hidden ${className}`}
    >
      {tranches.map((t) => {
        const isActive = t.tranche === active;
        return (
          <button
            key={t.tranche}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(t.tranche)}
            className={
              'flex flex-col items-start rounded-lg border px-stack-md py-stack-sm ' +
              'text-left transition-colors motion-reduce:transition-none ' +
              `${focusRing} ${isActive ? itemActive : itemInactive}`
            }
          >
            <TrancheLabel summary={t} isActive={isActive} />
          </button>
        );
      })}
    </div>
  );
}
