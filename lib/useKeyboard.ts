'use client';

import { useEffect, useRef } from 'react';

/**
 * A keydown → handler map. Keys are `KeyboardEvent.key` values
 * (e.g. 'ArrowLeft', 'ArrowRight', 'Escape', ' ' for Space). The matched handler
 * is invoked with the raw event and the default action is prevented — so Space
 * cannot scroll the page and a focused control's native Space-activation is
 * superseded (the bound handler always wins); Enter is left unbound, so it still
 * natively activates a focused <button>.
 */
export type KeyMap = Record<string, (event: KeyboardEvent) => void>;

/**
 * True when `el` is a field that already absorbs typed characters — so a global
 * shortcut must NOT hijack keys from it. Mirrors the guard in
 * components/library/SearchBar.tsx. `instanceof HTMLElement` narrows the type
 * (no cast) and rules out null / non-element targets.
 */
function isEditableTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName; // tagName is uppercase in HTML documents
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return el.isContentEditable;
}

/**
 * Reusable key-binding hook (TICKET-015). Binds a SINGLE document-level `keydown`
 * listener for the calling component's lifetime and dispatches to the handler
 * matching `event.key`.
 *
 * The keymap is read through a ref refreshed every render, so the one stable
 * listener (empty-deps effect = a clean single add/remove with no churn, torn down
 * on unmount) always invokes the CURRENT closures. That is what lets handlers close
 * over changing values — e.g. the Practice deck's `index`/`count` clamp guards —
 * without rebinding the listener on every render.
 *
 * Ignored: events another handler already acted on (`defaultPrevented`), IME
 * composition (`isComposing`), keys pressed with a Cmd/Ctrl/Alt modifier (so
 * browser/OS shortcuts like Cmd+→ aren't hijacked), and events targeting an editable
 * field. Effects don't run during static export / prerender, so there is no
 * SSR/hydration concern under `output: 'export'`.
 */
export function useKeyboard(keyMap: KeyMap): void {
  const keyMapRef = useRef(keyMap);
  // Latest-ref: keep the single listener pointed at the current handlers.
  keyMapRef.current = keyMap;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;

      const handler = keyMapRef.current[e.key];
      if (!handler) return;

      e.preventDefault();
      handler(e);
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);
}
