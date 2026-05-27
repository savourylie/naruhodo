# [TICKET-027] TEST: Checkpoint 5 — Final End-to-End

## Status
`pending`

## Dependencies
- Requires: #026 ✅

## Description
This is the final gate for the project. It runs the complete PRD §10 acceptance suite against the production static build and confirms every flow — browsing, multi-key search, category/tranche filtering, card flip and keyboard navigation, furigana and 繁/簡 toggles, TTS, and progress — works end to end with no backend.

This checkpoint represents "shippable." It verifies not just that features exist but that they cohere into the calm, masterable study tool the PRD describes, on the actual static artifact that will be deployed to `naruhodo.munch.love`. Nothing ships until every criterion passes.

## Acceptance Criteria (PRD §10)
- [ ] The seed JSON loads with no errors and all word cards render correctly.
- [ ] Searching "けっこう", "結構", and "相當" each hits the same 結構 card.
- [ ] Card fronts hide furigana by default; flipping reveals reading, meaning, example, and the audio button.
- [ ] `is_false_friend: true` cards show the warning-red marker and the `note`.
- [ ] The audio button reads the word in `ja-JP`.
- [ ] `←/→` navigate, `Space` flips, `Esc` exits Practice, and `/` focuses search — all work.
- [ ] The 繁/簡 toggle correctly switches meaning language; the furigana toggle correctly shows/hides front ruby.
- [ ] Tranche selection scopes Library + Practice and progress persists; the full flow runs from the static `out/` build (`npx serve out`) with no console errors and is usable on mobile.

## Implementation Notes
- This is a manual test execution ticket — no code changes unless bugs are found during testing.
- Run against the **built static export**, not just the dev server, to catch export-only issues (hydration, font/JSON paths, `localStorage` SSR guards).
- Common failure modes: a feature that works in `dev` but breaks in `out/`; persistence not surviving reload on the static build; TTS unavailability handling; mobile layout regressions.
- Test commands: `npm run build` → `npx serve out`, then walk every PRD §10 item; cross-check against the four design mockups for visual fidelity.

## Testing
Walk the full PRD §10 checklist on the static build and record pass/fail for each. This is the definition of done for the MVP+P1 scope; file follow-up tickets for any deferred/Future items (SRS, pitch accent, real audio, dictation, search insights).
