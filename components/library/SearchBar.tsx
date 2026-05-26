'use client';

import { useEffect, useRef } from 'react';

interface SearchBarProps {
  /** Current query (controlled). */
  value: string;
  /** Called with the new query on every keystroke. */
  onChange: (value: string) => void;
  /** Placeholder text; the page passes a tranche-specific hint. */
  placeholder?: string;
  /** Extra classes for the wrapper (e.g. top spacing from the heading). */
  className?: string;
}

/**
 * True when `el` is a field that already absorbs typed characters — so the
 * global `/` shortcut must NOT hijack focus from it. Covers form controls and
 * any contenteditable region. `instanceof HTMLElement` narrows the type (no
 * cast) and rules out null / non-element targets.
 */
function isEditableTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName; // tagName is uppercase in HTML documents
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return el.isContentEditable;
}

/**
 * Library search box (TICKET-010) — a controlled input that drives the live
 * grid filter, with a `/` keyboard-shortcut hint and the Ogden-style global
 * `/` focus shortcut (PRD §4.3): pressing `/` anywhere that isn't already a
 * text field focuses this box and swallows the literal "/".
 *
 * The border is a constant 2px (muted → charcoal on focus) so focus never
 * shifts layout, matching DESIGN.md's "crisp 2px primary border" focus state.
 * Presentational only: query state lives in the page so search composes with
 * the category filter (TICKET-011) before pagination.
 */
export default function SearchBar({
  value,
  onChange,
  placeholder,
  className = '',
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Global "/" focus shortcut. Registered once (stable ref → empty deps) and
  // torn down on unmount so a remount never double-binds. Runs only in the
  // browser (effects don't fire during static export / prerender), so there is
  // no SSR/hydration concern.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Bail if it's not "/", another handler already acted, an IME is
      // composing, or focus is already in a text field (so "/" types normally
      // there — including inside this very input).
      if (e.key !== '/' || e.defaultPrevented || e.isComposing) return;
      if (isEditableTarget(e.target)) return;
      e.preventDefault(); // swallow the literal "/"
      inputRef.current?.focus();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={`relative ${className}`}>
      {/* Decorative magnifier — inline SVG (the app loads no icon font). */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant"
      >
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>

      <input
        ref={inputRef}
        type="text"
        value={value}
        // Fires continuously, including mid-IME-composition — that is the
        // desired live-filter behavior (PRD §10), so it is intentionally not
        // gated behind compositionend.
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search words"
        className="w-full rounded border-2 border-surface-muted bg-paper py-stack-md pl-12 pr-12 text-body-lg text-on-surface placeholder:text-on-surface-variant transition-colors motion-reduce:transition-none focus:border-on-surface focus:outline-none"
      />

      {/* Shortcut hint; decorative, so hidden from assistive tech. */}
      <kbd
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rounded border border-outline-variant px-1.5 py-0.5 text-xs text-on-surface-variant opacity-40"
      >
        /
      </kbd>
    </div>
  );
}
