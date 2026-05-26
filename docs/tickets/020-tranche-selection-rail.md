# [TICKET-020] Tranche Selection & Progression Rail

## Status
`pending`

## Dependencies
- Requires: #016 ✅

## Description
Introduce the tranche (批次) mechanic that delivers the PRD's "背得完" feeling — finite, masterable batches rather than an endless word sea (§1, §6, §9 P1). A left progression rail lists the tranches (e.g. Tranche 1 · 1–200 · Fundamental, Tranche 2 · 201–400 · Intermediate, …) with the active one highlighted, and selecting a tranche scopes both the Library grid and the Practice deck to that batch.

This ticket delivers tranche selection and the rail UI; the per-tranche progress tracking and completion cue come next in TICKET-021.

## Acceptance Criteria
- [ ] A progression rail renders the available tranches with their range and level label; the active tranche is visually emphasized (per the search mockup's rail).
- [ ] Selecting a tranche filters the Library grid to that tranche and updates the "Tranche N · X words" heading and count.
- [ ] The selected tranche scopes the Practice deck (entering Practice drills only that tranche).
- [ ] On mobile the rail collapses into an accessible control (e.g. a dropdown/segmented control) rather than a fixed sidebar.

## Design Reference
> `docs/design-system/naruhodo_search_filters/screen.png` (left rail: "PROGRESSION 357/850", Tranche 1 1–200 Fundamental active, Tranche 2/3/4 with levels)
- **Layout**: DESIGN.md § Layout & Spacing; **Style**: § Brand & Style (restraint)

## Visual Reference
A quiet left rail listing Tranche 1–4 with their numeric ranges and level names; the active tranche carries a small accent marker (the mockup uses a red active bar). Choosing "Tranche 2" reflows the Library to that batch and updates the heading/count; later tranches read as locked/dimmed until reached. On mobile this becomes a compact selector above the grid.

## Implementation Notes
- Key files: `components/library/TrancheRail.tsx`; integrate into `app/page.tsx` and the practice scope (`PracticeDeck`/URL param from TICKET-014).
- Derive tranche list from the data (`lib/data.ts` distinct tranches) plus a small labels map for range/level names; the seed is all tranche 1, so design the rail to render whatever tranches exist.
- Tranche scope composes with the category filter + search (AND).

## Testing
- `npm run dev`; select a tranche and confirm the grid, heading, and count scope to it; enter Practice and confirm the deck is limited to the selected tranche; check the mobile selector.
