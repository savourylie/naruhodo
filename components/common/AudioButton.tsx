'use client';

import { useEffect } from 'react';

import { cancel, speak, useSpeechAvailable } from '@/lib/tts';

interface AudioButtonProps {
  /** Text to speak — pass the word's `reading` (kana) for an unambiguous pronunciation. */
  text: string;
  /** Extra classes for placement/spacing from the parent. */
  className?: string;
}

/** Heroicons v2 `speaker-wave` (MIT) — the speaker affordance. */
function SpeakerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
    </svg>
  );
}

/**
 * Audio button (TICKET-019) — a speaker that pronounces `text` via the browser's
 * `SpeechSynthesis` (ja-JP). Directly attacks the "看得懂、唸不出" pain point.
 *
 * Graceful degradation: renders NOTHING when speech is unsupported or no Japanese
 * voice exists (per the mockup — "the icon simply isn't offered"), so there's never
 * a dead/broken control. `useSpeechAvailable` flips to `true` only once a ja voice
 * is confirmed (voices load asynchronously), so the button appears when usable.
 *
 * Designed to sit inside a clickable card (FlipCard): the click handler calls
 * `e.stopPropagation()` so pressing the speaker never also flips the card. As a real
 * `<button>` it is keyboard-activatable; Enter activates it natively. (When used on
 * the Practice deck, Space remains the global flip shortcut — see lib/useKeyboard.ts.)
 */
export default function AudioButton({ text, className = '' }: AudioButtonProps) {
  const available = useSpeechAvailable();

  // Stop any in-progress speech if the button unmounts (e.g. stepping to the next card).
  useEffect(() => () => cancel(), []);

  if (!available) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
      }}
      aria-label="Play pronunciation"
      title="Play pronunciation"
      className={
        'inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ' +
        'text-on-surface-variant transition-transform motion-reduce:transition-none ' +
        'hover:bg-[color-mix(in_srgb,var(--color-on-surface)_8%,transparent)] hover:text-on-surface ' +
        'active:scale-95 active:text-on-surface ' +
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface ' +
        `focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${className}`
      }
    >
      <SpeakerIcon />
    </button>
  );
}
