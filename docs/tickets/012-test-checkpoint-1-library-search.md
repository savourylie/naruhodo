# [TICKET-012] TEST: Checkpoint 1 — Library & Search

## Status
`pending`

## Dependencies
- Requires: #010 ✅, #011 ✅

## Description
This is the Phase 2 gate. It verifies the Library is fully usable for browsing and lookup — the grid, the multi-key search, and the category filter all work individually and in combination — before Practice Mode is built on top.

The Library is the product's front door and the home of several PRD §10 acceptance criteria (the multi-key search test in particular). Confirm those pass here so Practice Mode (Phase 3) can be evaluated independently. Do not start TICKET-013 until every check passes.

## Acceptance Criteria
- [ ] `/` renders the seed words as a responsive grid (3/2/1 columns) with correct chips, false-friend badges, kanji styling, and a working "Load More" + accurate "Showing X of Y" count.
- [ ] Searching "けっこう", "結構", and "相當" each returns the 結構 card; meaning-based queries also match (PRD §10).
- [ ] `/` focuses the search box from anywhere on the page (and does not type a literal "/"); empty-query restores the full list; a no-match query shows the empty state.
- [ ] Each category filter narrows the grid correctly, "ALL" resets, and filter + search compose with AND semantics.
- [ ] No console errors during any of the above; `npm run build` still static-exports cleanly.

## Implementation Notes
- This is a manual test execution ticket — no code changes unless bugs are found during testing.
- Common failure modes: `/` shortcut firing while typing in the box; search not normalizing case; filter and search overwriting each other's state instead of composing; Load-More count not reflecting the filtered subset; grid not collapsing to 1 column on mobile.
- Test commands: `npm run dev` for interaction; `npm run build` to confirm export integrity.

## Testing
Record pass/fail per criterion. The multi-key search criterion is a hard gate (PRD acceptance). All must pass before TICKET-013.
