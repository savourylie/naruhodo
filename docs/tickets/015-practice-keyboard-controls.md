# [TICKET-015] Practice Keyboard Controls

## Status
`pending`

## Dependencies
- Requires: #014 ✅

## Description
Add the keyboard navigation that makes Practice Mode fast and Ogden-faithful (PRD §4.6): `←` / `→` move to the previous / next word, `Space` flips the current card, and `Esc` exits back to the Library. These shortcuts are the difference between a clicky demo and a real drilling tool, so they're a focused ticket layered onto the working Practice page.

## Acceptance Criteria
- [ ] `←` selects the previous word and `→` the next, wrapping/clamping consistently with the on-screen Prev/Next buttons; the counter updates.
- [ ] `Space` flips the current card front↔back and does not scroll the page.
- [ ] `Esc` exits Practice Mode and returns to the Library (`/`).
- [ ] Shortcuts are active only on the Practice screen and are cleaned up on unmount (no leaked listeners, no interference with the Library's `/` shortcut).

## Design Reference
> `docs/design-system/naruhodo_practice_mode_front/screen.png` (legend: "SPACE — FLIP / LEFT / RIGHT / ESC — EXIT")
- **Note**: PRD-faithful — LEFT/RIGHT are previous/next word, NOT the mockup legend's "Again/Good" grading.

## Visual Reference
A subtle keyboard legend along the bottom of the Practice screen ("SPACE — FLIP · ← PREV · → NEXT · ESC — EXIT"). Pressing the keys drives the card exactly as the on-screen buttons do — Space visibly flips, arrows step through, Esc returns to the Library.

## Implementation Notes
- Key files: `lib/useKeyboard.ts` (reusable key-binding hook), `components/practice/PracticeDeck.tsx` (consume it).
- `preventDefault()` on Space (avoid page scroll) and on arrows if needed; only bind while the deck is mounted.
- Reuse/extend the same hook the Library uses for `/` if convenient, but keep bindings scoped per screen.

## Testing
- `npm run dev` on `/practice`; verify ←/→ step the deck, Space flips without scrolling, Esc returns to `/`; navigate away and back to confirm listeners don't accumulate.
