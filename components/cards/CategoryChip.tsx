import { categoryMeta, type WordType } from '@/lib/types';

interface CategoryChipProps {
  /** Word classification; selects label + colour from `categoryMeta`. */
  type: WordType;
  /**
   * Which label to render: English caps (default — the library grid, TICKET-008)
   * or the Japanese label (filters / practice flip card, TICKET-013).
   */
  lang?: 'en' | 'ja';
  /** Extra classes for the parent card to position / space the chip. */
  className?: string;
}

/**
 * Token name (e.g. "wago-blue") → the CSS variable defined in app/globals.css
 * (`--color-wago-blue`). The "token X ↔ --color-X" convention holds for every
 * token, so this stays the single mapping — no duplicated colour table.
 */
const colorVar = (token: string) => `var(--color-${token})`;

/**
 * Small desaturated pill naming a word's type (TICKET-007).
 *
 * Presentational only — placement is the parent's job. Colour + label come from
 * `categoryMeta` (lib/types.ts), the single source of truth shared with the
 * filter chips, so labels/colours never drift and there is no hard-coded hex.
 *
 * The tinted background is produced with CSS `color-mix` rather than Tailwind's
 * slash-opacity: the design tokens are `var()`-based, so `bg-<token>/10` silently
 * fails with them (see tailwind.config.ts). `color-mix` baseline is Chrome/Edge
 * 111, Safari 16.2, Firefox 113 (2023); older browsers drop the background and
 * show legible colored text — an acceptable degradation.
 */
export default function CategoryChip({ type, lang = 'en', className = '' }: CategoryChipProps) {
  const meta = categoryMeta[type];
  const label = lang === 'ja' ? meta.label : meta.labelEn;

  return (
    <span
      // `text-label-caps` includes `uppercase`: a no-op on CJK (漢語 is unchanged)
      // and exactly right for the English caps — so it applies for both langs.
      className={`inline-flex items-center rounded-lg px-2 py-0.5 text-label-caps ${className}`}
      style={{
        color: colorVar(meta.color),
        backgroundColor: `color-mix(in srgb, ${colorVar(meta.color)} 12%, transparent)`,
      }}
    >
      {label}
    </span>
  );
}
