# [TICKET-016] TEST: Checkpoint 2 — Practice Mode

## Status
`pending`

## Dependencies
- Requires: #014 ✅, #015 ✅

## Description
This is the Phase 3 gate. It verifies the full Practice Mode loop — entering from the Library with a scoped deck, flipping cards, navigating with both buttons and keyboard, and exiting — works end to end before the Phase 4 experience features (furigana, 繁/簡, TTS, tranches) layer on.

Practice Mode is the product's "drill" half and validates several PRD §4.5–§4.6 behaviors and the card front/back contract from §4.1. Confirm the flip hides the reading on the front and reveals the full back, and that keyboard parity with the buttons holds. Do not start TICKET-017 until all checks pass.

## Acceptance Criteria
- [ ] From the Library, "Start Practice" enters `/practice` with a deck that respects the current category/tranche scope; the counter shows correct position/size.
- [ ] The front shows only the word (reading hidden); flipping (button or `Space`) reveals reading + meaning + example, and false friends show the warning note.
- [ ] `←`/`→` and the Prev/Next buttons both step the deck and reset cards to the front; deck ends are handled without errors.
- [ ] `Esc` and "Back to Library" both return to `/`; the Library state is intact on return.
- [ ] No console errors throughout; `npm run build` static-exports cleanly.

## Implementation Notes
- This is a manual test execution ticket — no code changes unless bugs are found during testing.
- Common failure modes: `Space` scrolling the page; advancing a card leaving it on the "back" face; keyboard listeners persisting after exit and hijacking the Library; deck scope ignored when entering from a filtered Library; counter off-by-one at deck ends.
- Test commands: `npm run dev` for interaction; `npm run build` for export integrity.

## Testing
Record pass/fail per criterion. The front-hides-reading and keyboard-parity criteria are hard gates. All must pass before TICKET-017.
