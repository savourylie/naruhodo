# [TICKET-010] Multi-Key Search + `/` Focus Shortcut

## Status
`pending`

## Dependencies
- Requires: #009 ✅

## Description
Add the search capability that defines the product's "speed lookup" promise: a single input that matches a word whether the user types the kanji (結構), the kana reading (けっこう), or the Chinese meaning (相當). This is a PRD §10 acceptance test and a core P0 feature (§4.3). Matching is in-memory across the small dataset — no index service needed (§7).

Following the Ogden convention (§4.3, §4.6), pressing `/` anywhere focuses the search box. Search results feed the existing `WordGrid`, so the grid simply renders the filtered subset.

## Acceptance Criteria
- [ ] A search input renders in the Library header with a visible `/` keyboard-shortcut hint on the right (per § Components > Inputs); focused state shows the crisp 2px primary border (§ Elevation & Depth > Focus).
- [ ] Typing filters the grid live, case-insensitively, matching against `word`, `reading`, `meaning_zh_tw`, and `meaning_zh_cn`.
- [ ] Searching "けっこう", "結構", and "相當" each surfaces the 結構 card (PRD §10 acceptance criterion).
- [ ] Pressing `/` (when not already typing in an input) focuses the search box and prevents the literal "/" from being entered.
- [ ] An empty-result state shows a calm "no matches" message; clearing the query restores the full list.

## Design Reference
> `docs/design-system/naruhodo_word_library/screen.png` ("Search Tranche 1…" with `/` hint), `docs/design-system/naruhodo_search_filters/screen.png` (focused search with query)
- **Components**: DESIGN.md § Components > Inputs (Search)
- **Note**: PRD-faithful lean — implement plain multi-key matching only. Do NOT build the mockup's "Search Insights / Related Tricky Words / Top Match" panel.

## Visual Reference
A full-width search field below the nav with a placeholder ("Search Tranche 1…") and a small `/` chip on the right edge. On focus, a sharp 2px charcoal border appears. As the user types "けっこう", the grid narrows to matching cards. With no matches, a quiet centered message replaces the grid.

## Implementation Notes
- Key files: `components/library/SearchBar.tsx`, `lib/search.ts`.
- `lib/search.ts` exports a pure `searchWords(words, query): Word[]`; normalize case and trim. No fuzzy library needed for the seed; keep it simple and fast.
- Wire the `/` global listener in the page or a small hook; ignore the shortcut when focus is already in an input/textarea.
- Lift query state to `app/page.tsx` and pass `searchWords(...)` output into `WordGrid` (composing with the filter from TICKET-011).

## Testing
- `npm run dev`; type each of 結構/けっこう/相當 and confirm the same card appears; press `/` from the grid and confirm the box focuses; verify the empty state.
