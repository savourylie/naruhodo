'use client';

import { categoryMeta, type WordType } from '@/lib/types';

interface CategoryFilterProps {
  /**
   * WordTypes present in the data, in canonical order — pass `getCategories()`
   * (lib/data.ts), which already filters to types that actually appear and
   * orders them by the canonical WORD_TYPES sequence.
   */
  categories: WordType[];
  /** The selected category, or `null` for "ALL" (no filter). */
  active: WordType | null;
  /** Called with the next selection: a `WordType` for a chip, `null` for ALL. */
  onChange: (next: WordType | null) => void;
  /** Extra classes for the wrapper (e.g. top spacing from the search bar). */
  className?: string;
}

// Shared chip shape + interaction. `rounded-lg` (0.5rem) matches DESIGN.md
// § Shapes for chips; `text-label-caps` matches § Category Chips (its uppercase
// is a no-op on CJK and renders "all" -> "ALL"). Focus ring mirrors the
// Load-More button / WordCard so focus styling stays consistent app-wide.
const chipBase =
  'inline-flex items-center rounded-lg px-stack-md py-stack-sm text-label-caps ' +
  'transition-colors motion-reduce:transition-none focus-visible:outline-none ' +
  'focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-paper';

// Monochrome treatment (see TICKET-011 plan): the selected chip is a charcoal
// fill, inactive chips are quiet outlined pills that darken on hover — the same
// surface-muted -> outline-variant move used by the Load-More button and cards.
// Deliberately distinct from the colour-tinted static CategoryChip: this is an
// interactive control, not a metadata tag.
const chipActive = 'border border-on-surface bg-on-surface text-paper';
const chipInactive =
  'border border-surface-muted bg-paper text-on-surface-variant ' +
  'hover:border-outline-variant hover:text-on-surface';

/**
 * Category filter row (TICKET-011) — "ALL" plus one chip per `WordType` present
 * in the data, letting the user narrow the Library to a single word type
 * (PRD §4.2). Selecting a chip emphasises it (filled charcoal); "ALL" clears the
 * filter. Composes with search: the page applies this filter and the query
 * together (AND) before paginating, so the grid keeps receiving a plain subset.
 *
 * Presentational only — selection state lives in app/page.tsx (lifted so it can
 * chain with search). Labels/order come from `categoryMeta` + `getCategories()`,
 * the single source of truth, so the filter can never drift from the card chips.
 *
 * Rendered as a `role="group"` of toggle buttons (`aria-pressed`): each is a real
 * <button>, so it gets Enter/Space activation and focus for free, and the global
 * "/" search shortcut is unaffected (buttons aren't editable targets).
 */
export default function CategoryFilter({
  categories,
  active,
  onChange,
  className = '',
}: CategoryFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter by category"
      // flex-wrap so chips reflow onto multiple rows on narrow screens rather
      // than overflowing — no horizontal scroll, matching the mobile-first layout.
      className={`flex flex-wrap gap-stack-sm ${className}`}
    >
      <button
        type="button"
        aria-pressed={active === null}
        onClick={() => onChange(null)}
        className={`${chipBase} ${active === null ? chipActive : chipInactive}`}
      >
        All
      </button>

      {categories.map((type) => {
        const isActive = active === type;
        return (
          <button
            key={type}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(type)}
            className={`${chipBase} ${isActive ? chipActive : chipInactive}`}
          >
            {categoryMeta[type].label}
          </button>
        );
      })}
    </div>
  );
}
