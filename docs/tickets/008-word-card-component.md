# [TICKET-008] Word Card (Library Grid) Component

## Status
`pending`

## Dependencies
- Requires: #007 ✅

## Description
Build the Word Card used in the Library grid — the compact artifact-style card that presents one word at a glance. Per the Word Library mockup: the category chip sits top-left, the false-friend badge (when applicable) top-right, the kanji/kana表記 is centered as the hero element in `card-kanji` serif, and a short meaning sits in italic below. This is the primary browsing unit and is reused conceptually by the grid (TICKET-009).

The card front "tests reading" — by default it shows the word without furigana (PRD §4.1). Expose a `showFurigana` prop now (wired to real ruby in TICKET-017) so the component is forward-compatible without doing the ruby work yet.

## Acceptance Criteria
- [ ] Given a `Word`, the card renders: category chip (top-left), centered kanji in `card-kanji` style, and the meaning below; false-friend words additionally show the `FalseFriendBadge` top-right.
- [ ] The card uses a subtle 1px border (`#E7E2D4`) rather than a heavy shadow, with the `DEFAULT` (0.25rem) radius and generous padding (§ Layout).
- [ ] By default no furigana is shown; a `showFurigana` prop exists (may render the plain reading placeholder for now — full ruby is TICKET-017).
- [ ] Hovering the card produces a near-imperceptible tactile feedback (subtle tint/elevation) per § Elevation & Depth, with no layout shift.

## Design Reference
> `docs/design-system/naruhodo_word_library/screen.png` (grid cards: chip, kanji, italic meaning, ⚠ for false friends)
- **Components**: DESIGN.md § Components > Word Cards (Front)
- **Tokens**: § Typography (`card-kanji`, `body-md`), § Shapes, § Elevation & Depth

## Visual Reference
A calm, mostly-empty card on the paper background. Small "KANGO" chip top-left; for 結構/勉強, a small warning triangle top-right. The kanji (e.g. 結構) is large, centered, in Noto Serif JP. Below, in smaller italic Inter, the meaning ("Splendid, enough"). The card reads like a premium physical flashcard — bordered, padded, uncluttered.

## Implementation Notes
- Key files: `components/cards/WordCard.tsx`.
- Compose `CategoryChip` + `FalseFriendBadge` from TICKET-007; position the badge absolutely within the card.
- Accept the full `Word` and a `showFurigana?: boolean`; keep click behavior (e.g. open detail/flip) as an optional prop callback so the grid decides.
- Mobile: reduce padding to `card-padding-mobile` (1.5rem) and kanji to the 36px mobile scale.

## Testing
- Render a handful of seed words (including a false friend and an onomatopoeia) in a scratch grid; verify chip color, badge presence, kanji sizing, and hover feedback.
