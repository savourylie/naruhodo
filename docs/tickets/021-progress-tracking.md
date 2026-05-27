# [TICKET-021] Progress Tracking & "Batch Complete" Sense

## Status
`pending`

## Dependencies
- Requires: #020 ✅

## Description
Give the tranche mechanic its payoff: a sense of progress and the satisfaction of finishing a batch (PRD §6, §9 P1 — "背完一批的成就感"). Track how many words in a tranche the learner has seen/practiced, show an overall progression indicator (e.g. "357 / 850 High-Frequency Words" as in the mockup), and surface a completion cue when a tranche is fully practiced. State is local-only (no accounts, PRD §2) and persisted to `localStorage`.

## Acceptance Criteria
- [ ] A `ProgressContext` records per-tranche "practiced" word ids, persisted to `localStorage` (no backend, no account).
- [ ] Practicing a word in Practice Mode marks it as seen/practiced for its tranche; the count updates.
- [ ] The progression rail/header shows an overall indicator (e.g. "X / total words") and per-tranche progress; completing a tranche surfaces a calm completion cue.
- [ ] Progress survives reloads and is reset-able (a clear/reset affordance), with no errors when storage is empty or unavailable.

## Design Reference
> `docs/design-system/naruhodo_search_filters/screen.png` ("PROGRESSION · 357 / 850 High-Frequency Words", active tranche progress)
- **Style**: DESIGN.md § Brand & Style (avoid gamification tropes — keep the cue sophisticated/calm)

## Visual Reference
Near the progression rail, a quiet "X / 850 High-Frequency Words" line and a slim progress indicator on the active tranche. As the user practices, the numbers tick up. Finishing a tranche shows a restrained "batch complete" acknowledgment — a moment of satisfaction, not confetti.

## Implementation Notes
- Key files: `lib/context/ProgressContext.tsx` (provider in `app/layout.tsx`); read/update from `PracticeDeck` (mark practiced on advance/flip) and display in `TrancheRail`/header.
- Keep the "practiced" definition simple and documented (e.g. card was flipped/viewed once); SSR-guard `localStorage`.
- This is a P1 progress sense, NOT spaced repetition — no scheduling/intervals (SRS is an explicit non-goal, §2/§11).

## Testing
- `npm run dev`; practice several words, confirm counts increment and persist across reload; complete a small tranche (or temporarily shrink one) to see the completion cue; exercise the reset affordance.
