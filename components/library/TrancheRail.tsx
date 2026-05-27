'use client';

import ProgressSummary from '@/components/library/ProgressSummary';
import type { TrancheProgress } from '@/lib/progress';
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
  /**
   * Per-tranche progress (TICKET-021), keyed by tranche number — drives the slim meter
   * under each row/chip. Optional, so the rail still renders without progress wiring.
   */
  progressByTranche?: Map<number, TrancheProgress>;
  /**
   * Overall practiced/total for the ProgressSummary at the top of the DESKTOP rail
   * (TICKET-021). Consumed only by <TrancheRail>; <TrancheSelect> ignores it (mobile gets
   * its own ProgressSummary from the page). Pair with `onReset`.
   */
  overall?: { practiced: number; total: number };
  /** Reset handler for the rail's ProgressSummary (desktop only). */
  onReset?: () => void;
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

/**
 * Label shared by the rail (vertical) and the mobile chips: the tranche name, its
 * freq_rank range + level, and — once progress wiring is supplied (TICKET-021) — a slim
 * practiced/total meter.
 */
function TrancheLabel({
  summary,
  isActive,
  progress,
}: {
  summary: TrancheSummary;
  isActive: boolean;
  progress?: TrancheProgress;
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
      {progress && <TrancheProgressMeter progress={progress} isActive={isActive} />}
    </>
  );
}

/**
 * Slim per-tranche progress meter (TICKET-021) — a thin bar plus a "{p} / {total}" or
 * "✓ Complete" line beneath a rail row / mobile chip. The bar is decorative (aria-hidden);
 * the textual count is the accessible source. Track / fill / text colours invert on the
 * active (charcoal) row so the meter stays legible on both fills, and stay monochrome —
 * TICKET-020 reserves warning-red for false friends. Every element is a <span> because
 * the meter renders inside a <button>, which permits only phrasing content.
 */
function TrancheProgressMeter({
  progress,
  isActive,
}: {
  progress: TrancheProgress;
  isActive: boolean;
}) {
  // Guarded so an empty tranche (total 0) yields 0% rather than NaN%.
  const pct =
    progress.total > 0 ? Math.round((progress.practiced / progress.total) * 100) : 0;
  const track = isActive ? 'bg-on-surface-variant' : 'bg-surface-muted';
  const fill = isActive ? 'bg-paper' : 'bg-on-surface';
  const text = isActive ? 'text-paper' : 'text-on-surface-variant';

  return (
    <span className="mt-stack-sm block">
      <span
        aria-hidden="true"
        className={`block h-1 w-full overflow-hidden rounded-full ${track}`}
      >
        <span
          className={`block h-full rounded-full ${fill}`}
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className={`mt-stack-sm block text-label-caps ${text}`}>
        {progress.complete ? '✓ Complete' : `${progress.practiced} / ${progress.total}`}
      </span>
    </span>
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
  progressByTranche,
  overall,
  onReset,
  className = '',
}: TrancheRailProps) {
  return (
    <nav
      aria-label="Select tranche"
      className={`hidden lg:block lg:w-56 lg:shrink-0 ${className}`}
    >
      {overall && onReset && (
        <ProgressSummary
          overall={overall}
          onReset={onReset}
          className="mb-stack-lg"
        />
      )}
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
                <TrancheLabel
                  summary={t}
                  isActive={isActive}
                  progress={progressByTranche?.get(t.tranche)}
                />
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
  progressByTranche,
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
            <TrancheLabel
              summary={t}
              isActive={isActive}
              progress={progressByTranche?.get(t.tranche)}
            />
          </button>
        );
      })}
    </div>
  );
}
