'use client';

import { useState } from 'react';

interface ProgressSummaryProps {
  /** Overall practiced/total across all words (from computeProgress().overall). */
  overall: { practiced: number; total: number };
  /** Clear all recorded progress — wired to ProgressContext.reset (AC4). */
  onReset: () => void;
  /** Extra classes for the wrapper (e.g. `lg:hidden` for the mobile copy). */
  className?: string;
}

// Shared focus ring — same treatment as every other interactive control (TrancheRail,
// CategoryFilter, PracticeDeck) so focus styling stays consistent app-wide.
const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-paper';

// Quiet caps text-button vocabulary, matching TrancheRail's understated controls.
const quietButton =
  'text-label-caps text-on-surface-variant transition-colors motion-reduce:transition-none ' +
  `hover:text-on-surface rounded ${focusRing}`;

/**
 * Overall progression line + reset affordance (TICKET-021). Renders the mockup's quiet
 * "PROGRESSION · X / Y High-Frequency Words" header (the eyebrow is authored in normal
 * case — .text-label-caps uppercases it) with the practiced count emphasised, mirroring
 * PracticeDeck's position counter.
 *
 * Used at BOTH breakpoints from one definition: inside <TrancheRail> at the top of the
 * desktop rail, and standalone in app/page.tsx with `lg:hidden` for mobile (the whole
 * rail is hidden below lg). This complementary two-site render is the same house pattern
 * as TrancheRail / TrancheSelect.
 *
 * Reset is a CALM inline two-step confirm (no jarring window.confirm): the quiet "Reset"
 * link swaps to a "Reset progress? · Confirm / Cancel" prompt, so clearing local progress
 * takes a deliberate second click. (Progress is re-recorded as soon as those words are
 * viewed again — reset clears the record, it doesn't lock anything.)
 */
export default function ProgressSummary({
  overall,
  onReset,
  className = '',
}: ProgressSummaryProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className={className}>
      <p className="text-label-caps text-on-surface-variant">Progression</p>
      <p className="mt-stack-sm text-body-md text-on-surface-variant">
        <span className="text-on-surface">{overall.practiced}</span> / {overall.total}{' '}
        High-Frequency Words
      </p>

      {confirming ? (
        <div className="mt-stack-sm">
          <p className="text-label-caps text-on-surface-variant">Reset progress?</p>
          <div className="mt-stack-sm flex items-center gap-stack-md">
            <button
              type="button"
              onClick={() => {
                onReset();
                setConfirming(false);
              }}
              className={`text-label-caps text-on-surface transition-opacity motion-reduce:transition-none hover:opacity-70 rounded ${focusRing}`}
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={quietButton}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className={`mt-stack-sm block ${quietButton}`}
        >
          Reset
        </button>
      )}
    </div>
  );
}
