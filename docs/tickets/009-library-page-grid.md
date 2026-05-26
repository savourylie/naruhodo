# [TICKET-009] Library Page — Grid, Tranche Heading & Load-More

## Status
`pending`

## Dependencies
- Requires: #008 ✅, #004 ✅

## Description
Assemble the Library (home) page: the responsive grid of Word Cards that is the app's primary surface. Per the Word Library mockup it shows a section heading ("Tranche 1 · 100 Essential Words"), a multi-column grid of cards, a "Load More" control, and a "Showing X of Y words" status line. This is where the seed data (TICKET-004) and the Word Card (TICKET-008) first come together into a usable screen.

This ticket delivers browsing only — search (TICKET-010) and category filtering (TICKET-011) layer on top next, so structure the page to accept a filtered/queried subset of words rather than always rendering everything.

## Acceptance Criteria
- [ ] `/` renders a responsive grid of Word Cards from the seed data: 3 columns on desktop, 2 on tablet, 1 on mobile, within the 1024px container with `gutter-grid` (1.5rem) spacing.
- [ ] A heading shows the current tranche and word count (e.g. "Tranche 1 · N Essential Words").
- [ ] An initial page of cards renders with a "Load More" button that reveals additional cards; a "Showing X of Y words" line reflects the current count.
- [ ] The page is driven by a (currently unfiltered) word list passed into a `WordGrid` so search/filter can supply a subset later, with no console errors.

## Design Reference
> `docs/design-system/naruhodo_word_library/screen.png` (grid, tranche heading, "Load More from Tranche 1", "Showing 9 of 100 words")
- **Layout**: DESIGN.md § Layout & Spacing (12-col, 1024px container, single-column mobile)

## Visual Reference
The Library at `/`: a heading "Tranche 1 · N Essential Words", then a tidy 3-column grid of Word Cards on the paper background with comfortable gutters. Below the grid, a centered "Load More" button and a muted "Showing X of Y words" caption. On mobile the grid collapses to one column with reduced side margins.

## Implementation Notes
- Key files: `app/page.tsx`, `components/library/WordGrid.tsx`.
- `WordGrid` takes `words: Word[]` and renders the cards; pagination/"load more" state lives in the page (client component) — start with e.g. 9–12 visible, increment on click.
- Read words via `lib/data.ts`. Keep the page ready to receive a filtered list from search/filter tickets (lift the source list to page state).

## Testing
- `npm run dev`, open `/`; confirm grid columns at desktop/tablet/mobile widths, that "Load More" reveals more cards, and the count line updates.
