# [TICKET-011] Category Filter Chips

## Status
`pending`

## Dependencies
- Requires: #009 ✅

## Description
Add the category filter row that lets users narrow the Library to one word type — the classification that is "most informative for Chinese speakers" (PRD §4.2). Per the Word Library mockup it's a horizontal row of chips: "ALL" plus 和語 / 漢語 / 外来語 / 擬音・擬態語 / 副詞, with the active chip emphasized (the mockup shows ALL filled charcoal). The filter composes with search so the two narrow the grid together.

## Acceptance Criteria
- [ ] A filter row renders "ALL" + one chip per `WordType` present in the data, sourced from `categoryMeta` (TICKET-003).
- [ ] Selecting a category filters the grid to that type; "ALL" clears the filter; the active chip is visually emphasized (filled/active state).
- [ ] Category filter and search apply together (e.g. filter 漢語 then search a reading narrows within 漢語).
- [ ] The active filter is reflected in the "Showing X of Y" count and respects the Load-More paging.

## Design Reference
> `docs/design-system/naruhodo_word_library/screen.png` (filter row: ALL active, 和語/漢語/外来語/擬音・擬態語/副詞)
- **Components**: DESIGN.md § Components > Category Chips (reuse styling), § Shapes

## Visual Reference
A row of pill chips beneath the search bar. "ALL" is filled charcoal (active by default); the rest are quiet outlined/tinted pills. Tapping "漢語" fills it and the grid updates to only 漢語 cards; the count line updates accordingly. Selecting "ALL" restores everything.

## Implementation Notes
- Key files: `components/library/CategoryFilter.tsx`.
- Reuse the `CategoryChip` look where sensible but this is an interactive control (selected state) — keep the active/inactive treatment distinct from the static card chips.
- Lift the active-category state to `app/page.tsx`; combine with the search query before passing the result list to `WordGrid` (filter then search, or vice versa — order doesn't matter for AND semantics).

## Testing
- `npm run dev`; click each category and confirm the grid + count update; combine a category with a search term and confirm AND behavior; confirm "ALL" resets.
