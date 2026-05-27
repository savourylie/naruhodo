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
  const { settings, toggleFurigana } = useSettings();

  // Practice is a full-screen, minimal-chrome stage (TICKET-014): hide the global
  // nav there so the card dominates and the in-page "Back to Library" is the sole
  // exit. startsWith so future /practice/... subroutes stay chromeless too.
  if (pathname.startsWith('/practice')) return null;

  // Exact-match home so `/` doesn't match every route; prefix-match practice so
  // future `/practice/...` subroutes stay active.
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const linkBase =
    'text-body-md transition-colors focus-visible:outline focus-visible:outline-2 ' +
    'focus-visible:outline-offset-2 focus-visible:outline-on-surface';

  return (
    <header className="border-b border-surface-muted">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-container-max items-center gap-stack-lg px-stack-md py-stack-md md:px-margin-page"
      >
        {/* Wordmark = home affordance, NOT a nav item — no aria-current/underline here. */}
        <Link
          href="/"
          className="text-headline-lg text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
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
        <div className="ml-auto flex items-center gap-stack-lg">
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
        </div>
      </nav>
    </header>
  );
}
