# [TICKET-014] Practice Mode Page — Deck, Counter & Prev/Next

## Status
`pending`

## Dependencies
- Requires: #013 ✅, #005 ✅

## Description
Build the full-screen Practice experience that steps a learner through a deck of flip cards one at a time (PRD §4.5). The page presents a single `FlipCard`, a "Back to Library" affordance, a progress counter ("N / total"), an explicit "FLIP CARD" button, and Previous/Next controls to move through the deck. The deck can be scoped by category and/or tranche so the user practices a chosen slice.

Per the plan's reconciliation, navigation is plain previous/next (PRD §4.6) — not the mockup's SRS-style "Again/Good" grading. Keyboard controls are added in TICKET-015; this ticket wires the on-screen buttons and deck state.

## Acceptance Criteria
- [ ] `/practice` shows one `FlipCard` at a time on a focused full-width stage, with "Back to Library" returning to `/`.
- [ ] A counter shows current position and deck size (e.g. "14 / 200"); Previous/Next move through the deck and the counter updates; ends of the deck are handled gracefully (no overflow).
- [ ] A "FLIP CARD" button flips the current card; advancing to another card resets it to the front (reading hidden).
- [ ] The deck can be scoped by category and/or tranche (e.g. via query param or a selector), and "Start Practice" from the Library enters this screen with the current scope.

## Design Reference
> `docs/design-system/naruhodo_practice_mode_front/screen.png` ("Back to Library", "Tranche 1 · 14 / 200", FLIP CARD button), `docs/design-system/naruhodo_practice_mode_back/screen.png` (PREVIOUS / NEXT WORD)
- **Layout**: DESIGN.md § Layout & Spacing (Flashcard Focus — card is the stage)

## Visual Reference
A calm full-screen view: "← Back to Library" top-left, "Tranche 1 — 14 / 200" top-right, a single large card centered, and below it a "FLIP CARD" button. Previous/Next controls let the user walk the deck; flipping reveals the back, advancing shows the next word's front. The chrome is minimal so the card dominates.

## Implementation Notes
- Key files: `app/practice/page.tsx`, `components/practice/PracticeDeck.tsx`.
- `PracticeDeck` owns: the scoped `Word[]`, current index, and flipped state; renders `FlipCard` + counter + nav buttons.
- Derive the deck from `lib/data.ts` filtered by scope; read scope from the URL (`?tranche=1&category=漢語`) so "Start Practice" can pass the Library's current filter.
- The "Start Practice" button in the Library (seen in mockups) links here with the active scope.

## Testing
- `npm run dev`, go to `/practice`; flip a card, click Next/Previous across several cards, confirm the counter and front-reset behavior; enter via "Start Practice" from a filtered Library and confirm the deck respects the scope.
