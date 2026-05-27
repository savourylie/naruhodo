'use client';

import { useEffect, useState } from 'react';

/**
 * Browser Web Speech (TTS) helpers (TICKET-019). Gives words a voice via the
 * built-in `SpeechSynthesis` API at `lang='ja-JP'` — zero cost, zero backend
 * (PRD §7). Support and Japanese-voice availability vary by browser, so every
 * entry point feature-detects and degrades gracefully rather than throwing.
 *
 * EXPORT-SAFE: the app is statically exported (`output: 'export'`), so this module
 * may be evaluated where `window` doesn't exist. Nothing here touches `window` at
 * module scope — every browser access is lazy, inside a function guarded by
 * `getSynth()`.
 */

/**
 * The live `SpeechSynthesis` instance, or `null` when speech isn't usable here.
 * Checks both `speechSynthesis` and the `SpeechSynthesisUtterance` constructor so
 * callers can safely `new` an utterance after a truthy return.
 */
function getSynth(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null;
  if (!('speechSynthesis' in window)) return null;
  if (typeof window.SpeechSynthesisUtterance === 'undefined') return null;
  return window.speechSynthesis;
}

/** True when the browser exposes a usable `SpeechSynthesis` API. */
export function isSpeechSupported(): boolean {
  return getSynth() !== null;
}

/**
 * The first available Japanese voice, or `null`. Voice `lang` tags come in several
 * shapes across browsers ('ja-JP', 'ja_JP', 'ja'); normalize the separator and
 * match the `ja` prefix.
 */
export function getJaVoice(): SpeechSynthesisVoice | null {
  const synth = getSynth();
  if (!synth) return null;
  const voices = synth.getVoices();
  return voices.find((v) => v.lang?.toLowerCase().replace('_', '-').startsWith('ja')) ?? null;
}

/** True when a Japanese voice is currently available. */
export function hasJaVoice(): boolean {
  return getJaVoice() !== null;
}

/**
 * Speak `text` in Japanese. Cancels any in-progress/queued utterance first so
 * repeated calls never overlap (TICKET-019 AC). No-ops silently when speech is
 * unsupported or `text` is empty. Sets `lang='ja-JP'` and prefers an actual ja
 * voice when one exists (the lang tag is the fallback hint).
 */
export function speak(text: string): void {
  const synth = getSynth();
  if (!synth || !text) return;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  const voice = getJaVoice();
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
}

/** Stop any in-progress/queued speech. Safe to call when unsupported. */
export function cancel(): void {
  getSynth()?.cancel();
}

/**
 * React hook: `true` once a Japanese voice is confirmed available. Voices load
 * asynchronously in most browsers (`getVoices()` is often empty on first call),
 * so we re-check on `voiceschanged`. Starts `false` — correct for static
 * export/prerender (no window) and for the first client paint (voices not yet
 * loaded), so any dependent control is simply absent until a ja voice exists.
 */
export function useSpeechAvailable(): boolean {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const synth = getSynth();
    if (!synth) return; // unsupported → stays false, no listener registered

    const check = () => setAvailable(hasJaVoice());
    check(); // voices may already be loaded (Safari/Firefox often populate eagerly)
    synth.addEventListener('voiceschanged', check);
    return () => synth.removeEventListener('voiceschanged', check);
  }, []);

  return available;
}
