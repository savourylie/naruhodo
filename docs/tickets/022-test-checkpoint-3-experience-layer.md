# [TICKET-022] TEST: Checkpoint 3 — Experience Layer (P1)

## Status
`pending`

## Dependencies
- Requires: #017 ✅, #018 ✅, #019 ✅, #021 ✅

## Description
This is the Phase 4 gate. It verifies the full single-user experience layer — furigana toggle, 繁/簡 toggle, Web Speech TTS, and the tranche mechanic with progress — works together and persists, completing the PRD's P1 milestone.

These features share the Settings and Progress contexts and all touch `localStorage`, so cross-feature interactions and persistence are the main risk. Confirm every PRD §10 acceptance criterion that this phase owns (furigana toggle, 繁/簡 switch, TTS `ja-JP`) passes here before moving to data tooling and polish.

## Acceptance Criteria
- [ ] Furigana toggle shows/hides ruby on cards, practice fronts, and example sentences; OFF is the default; choice persists across reload (PRD §10).
- [ ] 繁/簡 toggle switches all Chinese meanings while UI chrome stays Traditional; choice persists (PRD §10).
- [ ] The audio button reads the word in `ja-JP`, cancels overlapping playback, and degrades gracefully where unsupported (PRD §10).
- [ ] Selecting a tranche scopes Library + Practice; practicing increments persisted progress; a tranche-complete cue appears; settings and progress survive a reload together.
- [ ] No console errors; toggles cause no layout shift; `npm run build` static-exports cleanly with all contexts.

## Implementation Notes
- This is a manual test execution ticket — no code changes unless bugs are found during testing.
- Common failure modes: `localStorage` read during SSR/export (hydration mismatch); contexts not wrapping both routes; furigana/script changes causing reflow jumps; TTS voices not yet loaded on first click; progress double-counting; tranche scope not composing with search/category filters.
- Test commands: `npm run dev` for interaction; `npm run build` for export integrity; test TTS in a browser with Japanese voices.

## Testing
Record pass/fail per criterion. The three PRD §10 criteria (furigana, 繁/簡, TTS) are hard gates. All must pass before TICKET-023.
