# [TICKET-019] Web Speech TTS Playback

## Status
`pending`

## Dependencies
- Requires: #016 ✅

## Description
Give words a voice using the browser's built-in Web Speech API (`SpeechSynthesis`) with a `ja-JP` utterance — zero cost, zero backend (PRD §7, P1 §9). An audio button on the flip-card back (and optionally the Library card) speaks the word aloud, directly attacking the "看得懂、唸不出" pain point. The `audio` field stays reserved for future real recordings (§5, §11).

Because TTS support and Japanese voice availability vary by browser, the feature must detect support and degrade gracefully (button hidden or disabled) rather than erroring.

## Acceptance Criteria
- [ ] Clicking the audio button on the flip-card back speaks the word's `reading`/`word` via `SpeechSynthesis` with `lang = 'ja-JP'` (PRD §10 acceptance criterion).
- [ ] If `SpeechSynthesis` is unavailable or no `ja-JP` voice exists, the button is disabled/hidden and nothing throws.
- [ ] Repeated clicks cancel any in-progress utterance before speaking again (no overlapping audio).
- [ ] The button matches the speaker-icon affordance in the mockup and is keyboard-activatable.

## Design Reference
> `docs/design-system/naruhodo_practice_mode_back/screen.png` (speaker icon under the word)
- **Tokens**: DESIGN.md § Colors / § Shapes (button styling consistent with the system)

## Visual Reference
A small speaker icon beneath the word on the flip-card back. Tapping it reads the Japanese aloud in a Japanese voice; the icon gives subtle pressed feedback. On a browser without Japanese TTS, the icon simply isn't offered — no broken control, no error.

## Implementation Notes
- Key files: `lib/tts.ts` (feature-detect, pick a `ja-JP` voice, `speak(text)` + `cancel()`), `components/common/AudioButton.tsx`; wire the button slot left in `FlipCard` (TICKET-013).
- Voices load asynchronously — handle `voiceschanged` before deciding availability.
- All client-side (`"use client"`); export-safe.

## Testing
- `npm run dev`; on a Chromium/Safari browser with Japanese voices, click the audio button on several cards and confirm `ja-JP` pronunciation and that re-clicks don't overlap; simulate no-support (or test in a browser lacking ja voices) to confirm graceful degradation.
