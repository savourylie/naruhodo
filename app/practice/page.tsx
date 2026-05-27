import { Suspense } from 'react';

import PracticeDeck from '@/components/practice/PracticeDeck';

/**
 * Practice route (TICKET-014) — a thin server wrapper whose only job is the
 * <Suspense> boundary around PracticeDeck.
 *
 * PracticeDeck reads `?tranche=&category=` via useSearchParams(); under
 * `output: 'export'` (next.config.mjs) an un-suspended useSearchParams() reader
 * fails `next build` with `missing-suspense-with-csr-bailout` (there is no server
 * to stream a fallback). The boundary here is therefore mandatory, not optional.
 *
 * No route segment config (`dynamic` / `revalidate` / `runtime`) — that would
 * conflict with the static export. The TopNav is hidden on /practice for the
 * full-screen stage (see components/nav/TopNav.tsx); the fallback mirrors the
 * stage's full-bleed layout so there is no flash/reflow before the deck mounts.
 */
export default function PracticePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[100svh] flex-col items-center justify-center px-stack-md md:px-margin-page">
          <p role="status" className="text-body-md text-on-surface-variant">
            Loading practice…
          </p>
        </main>
      }
    >
      <PracticeDeck />
    </Suspense>
  );
}
