'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { Script } from '@/lib/meaning';

/**
 * App-wide user preferences (TICKET-017) — the first React context in the app.
 *
 * Intentionally a small, extensible object rather than a lone boolean: TICKET-018
 * (繁/簡 Chinese-meaning toggle) adds `meaningScript` here without touching consumers
 * that only read `showFurigana`. Keep it dependency-free and JSON-serialisable — the
 * whole object is round-tripped through localStorage as one blob (see STORAGE_KEY), so
 * a new setting needs no new storage wiring.
 */
export interface Settings {
  /** Render the reading as ruby (furigana) above the word. Default OFF (PRD §4.1). */
  showFurigana: boolean;
  /** Which Chinese script meanings are shown in (TICKET-018). Default 'tw' (繁). */
  meaningScript: Script;
  /** Visual theme. Default light, with a dark paper mode inspired by Ogden. */
  theme: 'light' | 'dark';
}

/**
 * Deterministic defaults. Also the value used for the server-prerendered HTML
 * (next.config.mjs `output: 'export'`) and the client's FIRST render, so the two
 * match exactly and React never reports a hydration mismatch.
 */
const DEFAULT_SETTINGS: Settings = {
  showFurigana: false,
  meaningScript: 'tw',
  theme: 'light',
};

/** Single namespaced localStorage key holding the whole Settings object as JSON. */
const STORAGE_KEY = 'naruhodo:settings';

interface SettingsContextValue {
  settings: Settings;
  /** Flip furigana on/off. */
  toggleFurigana: () => void;
  /**
   * Generic patch setter — gives future settings (e.g. TICKET-018's meaning script)
   * a typed entry point without adding a bespoke method per field.
   */
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  /** Flip between light and dark themes. */
  toggleTheme: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

/**
 * Read STORAGE_KEY and return a Settings object, defaulting any missing or malformed
 * field. Total — never throws (a corrupt blob degrades to defaults). Called ONLY from
 * an effect (client-only), never during render, so it is safe under `output: 'export'`
 * where localStorage does not exist at build time.
 */
function readStoredSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      showFurigana:
        typeof parsed.showFurigana === 'boolean'
          ? parsed.showFurigana
          : DEFAULT_SETTINGS.showFurigana,
      meaningScript:
        parsed.meaningScript === 'tw' || parsed.meaningScript === 'cn'
          ? parsed.meaningScript
          : DEFAULT_SETTINGS.meaningScript,
      theme:
        parsed.theme === 'light' || parsed.theme === 'dark'
          ? parsed.theme
          : DEFAULT_SETTINGS.theme,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/**
 * App-wide settings provider — wrapped around the whole tree in app/layout.tsx so the
 * Library and Practice routes share one source of truth.
 *
 * SSR / static-export contract: state starts at DEFAULT_SETTINGS so the server-
 * prerendered HTML and the client's first render are identical (no hydration
 * mismatch). A mount effect then hydrates from localStorage and flips `hydrated`; the
 * persist effect is gated on `hydrated`, so we never stomp a stored preference with
 * the default before it has loaded. Worst case is a one-frame default→stored flash on
 * first load — acceptable because furigana is purely additive (it only adds <rt>).
 * This mirrors the client-only/SSR discipline documented in lib/useKeyboard.ts.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate once from localStorage after mount (client only). Empty deps → runs once.
  useEffect(() => {
    setSettings(readStoredSettings());
    setHydrated(true);
  }, []);

  // Persist on change — but only after hydration, so the initial default render can't
  // overwrite a stored preference. try/catch guards private-mode / quota failures
  // (in-memory state still works if the write is rejected).
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [settings, hydrated]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  const toggleFurigana = () => setSettings((s) => ({ ...s, showFurigana: !s.showFurigana }));

  const toggleTheme = () =>
    setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));

  const setSetting = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  return (
    <SettingsContext.Provider value={{ settings, toggleFurigana, setSetting, toggleTheme }}>
      {children}
    </SettingsContext.Provider>
  );
}

/** Access app settings. Throws if used outside <SettingsProvider> (dev guard). */
export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (ctx === null) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
