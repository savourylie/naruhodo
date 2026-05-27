'use client';

import { Fragment } from 'react';

import { useSettings } from '@/lib/context/SettingsContext';
import type { Script } from '@/lib/meaning';

/** The two scripts, in display order: 繁 (Traditional) then 簡 (Simplified). */
const OPTIONS: { value: Script; label: string }[] = [
  { value: 'tw', label: '繁' },
  { value: 'cn', label: '簡' },
];

/**
 * 繁 / 簡 meaning-script toggle (TICKET-018). Sits beside the furigana toggle in
 * TopNav and switches `meaningScript` in the global Settings context, so every
 * Chinese meaning (Library cards, Practice card back) re-renders at once. The
 * surrounding UI labels stay Traditional (PRD §8).
 *
 * Understated text toggle per DESIGN.md § Toggles — the active script gets weight +
 * an underline (matching the furigana toggle and active nav links), the inactive one
 * stays quiet. Rendered as a labelled group of two `aria-pressed` buttons so assistive
 * tech announces it as a script switch with the current selection.
 */
export default function ScriptToggle() {
  const { settings, setSetting } = useSettings();

  const base =
    'text-body-md transition-colors focus-visible:outline focus-visible:outline-2 ' +
    'focus-visible:outline-offset-2 focus-visible:outline-on-surface';

  return (
    <div role="group" aria-label="中文釋義" className="flex items-center gap-1">
      {OPTIONS.map(({ value, label }, i) => {
        const active = settings.meaningScript === value;
        return (
          <Fragment key={value}>
            {i > 0 && (
              <span aria-hidden="true" className="text-body-md text-outline-variant">
                /
              </span>
            )}
            <button
              type="button"
              onClick={() => setSetting('meaningScript', value)}
              aria-pressed={active}
              className={
                active
                  ? `${base} font-semibold text-on-surface underline underline-offset-4`
                  : `${base} text-on-surface-variant hover:text-on-surface`
              }
            >
              {label}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
