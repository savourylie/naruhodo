'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

/**
 * Practice-progress store (TICKET-021) — the second React context in the app, a
 * sibling to SettingsContext. Records which words the learner has *practiced* (seen
 * at least once in Practice Mode) so the Library can show a "X / total" progression
 * and a calm "batch complete" cue (PRD §6/§9 — 「背完一批的成就感」).
 *
 * STATE SHAPE — a single flat Set of practiced word ids, NOT a per-tranche map. Word
 * ids are globally unique and every Word already carries its own `tranche`
 * (lib/types.ts), so per-tranche grouping is a pure *projection* of this set over the
 * word data (see lib/progress.ts `computeProgress`). Keeping one normalised set means
 * progress can never drift from the data if a word is re-tranched or removed, and a
 * stale id simply fails the membership join and is ignored. This satisfies the ticket's
 * "records per-tranche practiced word ids" as observable behaviour without denormalising
 * storage — the same single-source-of-truth discipline as lib/data.ts. This is NOT
 * spaced repetition (PRD §2/§11): there is no scheduling, only a membership test.
 *
 * Local-only, no account/backend (PRD §2): the whole set round-trips through one
 * namespaced localStorage key as a JSON string[].
 */

/** Single namespaced localStorage key, parallel to SettingsContext's STORAGE_KEY. */
const STORAGE_KEY = 'naruhodo:progress';

interface ProgressContextValue {
  /** Practiced word ids. Treat as read-only; a membership test is the only read. */
  practiced: ReadonlySet<string>;
  /** Mark a word practiced. Idempotent — re-marking a known id is a no-op. */
  markPracticed: (wordId: string) => void;
  /** Clear all recorded progress (the reset affordance, AC4). */
  reset: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

/**
 * Read STORAGE_KEY and return the practiced-id Set. Total — never throws: a missing,
 * malformed, or non-array blob degrades to an empty Set, and any non-string entries are
 * dropped. Called ONLY from an effect (client-only), never during render, so it is safe
 * under next.config.mjs `output: 'export'` where localStorage is absent at build time.
 * Mirrors SettingsContext.readStoredSettings().
 */
function readStoredProgress(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set<string>();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set<string>();
    return new Set(parsed.filter((x): x is string => typeof x === 'string'));
  } catch {
    return new Set<string>();
  }
}

/**
 * Progress provider — wrapped around the whole tree in app/layout.tsx (inside
 * SettingsProvider) so the Library and Practice routes share one source of truth.
 *
 * SSR / static-export contract (identical to SettingsProvider): state starts EMPTY so
 * the server-prerendered HTML and the client's first render match exactly (no hydration
 * mismatch). A mount effect then hydrates from localStorage and flips `hydrated`; the
 * persist effect is gated on `hydrated` so the initial empty render can't stomp stored
 * progress before it loads.
 *
 * HYDRATION USES UNION, NOT REPLACE — the one place this provider differs from
 * SettingsProvider, and it matters. PracticeDeck (a descendant) marks the first card
 * practiced from a mount effect, and React commits child effects BEFORE parent effects.
 * So on a fresh hard-load of /practice the deck's mark fires before this hydrate effect;
 * a `setPracticed(readStoredProgress())` *replace* would discard that just-marked id.
 * Because "practiced" is monotonic (ids are only ever added, except on reset), unioning
 * the stored set with whatever is already in state is both correct and order-independent.
 * (On in-app navigation the layout — and thus this provider — stays mounted/hydrated, so
 * the union only has to recover the hard-load case.)
 */
export function ProgressProvider({ children }: { children: ReactNode }) {
  const [practiced, setPracticed] = useState<Set<string>>(() => new Set<string>());
  const [hydrated, setHydrated] = useState(false);

  // Hydrate once after mount (client only). UNION with current state (see the provider
  // doc) so a mark that raced ahead of this effect survives. Empty deps → runs once; do
  // NOT add `practiced` here or a post-reset re-run would resurrect cleared ids.
  useEffect(() => {
    setPracticed((prev) => new Set([...readStoredProgress(), ...prev]));
    setHydrated(true);
  }, []);

  // Persist on change — but only after hydration, so the initial empty render can't
  // overwrite stored progress. try/catch guards private-mode / quota failures (in-memory
  // state still works if the write is rejected — AC4 "no errors when storage unavailable").
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...practiced]));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [practiced, hydrated]);

  // Idempotent + stable. The `has` early-out returns the SAME Set when the id is already
  // present, so the mark-on-view effect in PracticeDeck can't thrash state or the persist
  // write across re-renders; useCallback([]) keeps the identity stable so it is a safe
  // effect dependency there.
  const markPracticed = useCallback((wordId: string) => {
    setPracticed((prev) => (prev.has(wordId) ? prev : new Set(prev).add(wordId)));
  }, []);

  const reset = useCallback(() => setPracticed(new Set<string>()), []);

  return (
    <ProgressContext.Provider value={{ practiced, markPracticed, reset }}>
      {children}
    </ProgressContext.Provider>
  );
}

/** Access practice progress. Throws if used outside <ProgressProvider> (dev guard). */
export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (ctx === null) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
