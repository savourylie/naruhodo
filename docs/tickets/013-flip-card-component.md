# [TICKET-013] Flip Card Component (Front / Back + Animation)

## Status
`pending`

## Dependencies
- Requires: #012 ✅, #007 ✅

## Description
Build the full-size flip card at the heart of Practice Mode. The front shows only the word表記 in large serif (the "guess the reading" challenge per PRD §4.1) with a flip affordance; the back reveals the answer — reading, then a horizontal divider, then the Chinese meaning, the example sentence, an audio button slot, and (for false friends) the warning note. Clicking the card flips it with a smooth micro-interaction (§ Brand & Style, § Elevation & Depth).

This is built before the Practice page (TICKET-014) because the page orchestrates a deck of these. Keep it PRD-faithful lean: the back shows reading + 中文釋義 + example only — NO romaji, NO English gloss, NO JLPT label, NO Again/Good grading (those mockup elements are intentionally excluded).

## Acceptance Criteria
- [ ] Front renders the `word` centered in `card-kanji` serif with no furigana by default and a subtle flip affordance; nothing reveals the reading.
- [ ] Back renders, in vertical rhythm: reading (`japanese-reading`), a horizontal divider, the Chinese meaning, and the example (`example.ja` in serif / `example.zh` in sans, per § Components > Example Sentences); a slot/button placeholder for audio is present (wired in TICKET-019).
- [ ] False-friend words show the `FalseFriendBadge` and render the `note` in a warning-red callout on the back.
- [ ] Clicking the card (or its flip button) toggles front/back with a smooth animation; the flip is reversible and has no layout jump.

## Design Reference
> `docs/design-system/naruhodo_practice_mode_front/screen.png` (front: large 大丈夫, flip affordance), `docs/design-system/naruhodo_practice_mode_back/screen.png` (back: chip, reading, divider, meaning, note callout, example)
- **Components**: DESIGN.md § Components > Word Cards (Front/Back), § Components > Example Sentences
- **Style**: § Brand & Style (micro-interactions), § Elevation & Depth (tactile active state)

## Visual Reference
Front: a large card on the paper stage showing just 大丈夫 centered in serif, with a faint flip icon. After flipping: the 漢語 chip, the reading けっこう, a thin divider, the Chinese meaning in sans, a red 注意 callout for false friends, and the example sentence (Japanese in serif with the target word emphasized, Chinese translation in sans below), plus a speaker button. The flip feels tactile and calm, not flashy.

## Implementation Notes
- Key files: `components/cards/FlipCard.tsx`.
- Implement the flip with CSS 3D transform (`transform: rotateY`, `backface-visibility: hidden`) or a controlled two-face crossfade; respect `prefers-reduced-motion` (polished in TICKET-025).
- Accept `word: Word`, controlled `flipped` + `onFlip` (so the page/keyboard can drive it), and `showFurigana`/script props for later phases.
- Audio button is a placeholder here; TICKET-019 supplies behavior.

## Testing
- Render a single seed word (use a false friend) on the Practice route stub; click to flip back and forth; verify front hides the reading and the back layout/order matches the mockup.
