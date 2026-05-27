'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import ScriptToggle from '@/components/nav/ScriptToggle';
import { useSettings } from '@/lib/context/SettingsContext';

const links = [
  { href: '/', label: 'Library' },
  { href: '/practice', label: 'Practice' },
] as const;

export default function TopNav() {
  const pathname = usePathname();
  // Read before any early return so the hook order stays stable (Rules of Hooks).
  const { settings, toggleFurigana, toggleTheme } = useSettings();

  // Practice is a full-screen, minimal-chrome stage (TICKET-014): hide the global
  // nav there so the card dominates and the in-page "Back to Library" is the sole
  // exit. startsWith so future /practice/... subroutes stay chromeless too.
  if (pathname.startsWith('/practice')) return null;

  // Exact-match home so `/` doesn't match every route; prefix-match practice so
  // future `/practice/...` subroutes stay active.
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const linkBase =
    'text-body-md rounded-sm transition-colors motion-reduce:transition-none focus-ring';

  return (
    <header className="border-b border-surface-muted">
      {/* flex-wrap + tighter mobile gaps so the wordmark, links, and display toggles
          reflow onto a second row instead of overflowing (no horizontal scroll at
          320–480px); the row spaces back out to gap-stack-lg from md up. */}
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-container-max flex-wrap items-center gap-x-stack-md gap-y-stack-sm px-stack-md py-stack-md md:gap-x-stack-lg md:px-margin-page"
      >
        {/* Wordmark = home affordance, NOT a nav item — no aria-current/underline here. */}
        <Link
          href="/"
          className="text-headline-lg text-on-surface rounded-sm focus-ring"
        >
          Naruhodo
        </Link>

        <ul className="flex items-center gap-stack-md">
          {links.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={
                    active
                      ? `${linkBase} font-semibold text-on-surface underline underline-offset-4`
                      : `${linkBase} text-on-surface-variant hover:text-on-surface`
                  }
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Display toggles, right-aligned (TICKET-017 furigana + TICKET-018 繁/簡).
            Library-only by construction — TopNav returns null on /practice — but the
            preferences they set apply there too via SettingsContext. Understated text
            toggles per DESIGN.md § Toggles: underline + weight for the active state,
            not loud switches. */}
        <div className="ml-auto flex items-center gap-stack-md md:gap-stack-lg">
          <button
            type="button"
            onClick={toggleFurigana}
            aria-pressed={settings.showFurigana}
            className={
              `${linkBase} ` +
              (settings.showFurigana
                ? 'font-semibold text-on-surface underline underline-offset-4'
                : 'text-on-surface-variant hover:text-on-surface')
            }
          >
            Show furigana
          </button>
          <ScriptToggle />
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={settings.theme === 'dark'}
            className={
              `${linkBase} ` +
              (settings.theme === 'dark'
                ? 'font-semibold text-on-surface underline underline-offset-4'
                : 'text-on-surface-variant hover:text-on-surface')
            }
          >
            {settings.theme === 'dark' ? 'Dark' : 'Light'}
          </button>
        </div>
      </nav>
    </header>
  );
}
