# [TICKET-007] Category Chip & False-Friend Badge Components

## Status
`pending`

## Dependencies
- Requires: #006 ✅, #003 ✅, #002 ✅

## Description
Build the two small metadata markers that recur on every card: the **category chip** (a desaturated pill naming the word's type — Wago/Kango/Gairaigo/Onomatopoeia/Adverb) and the **false-friend badge** (a warning-red marker flagging `is_false_friend` words). These are tiny, reusable, and depended on by the Word Card (TICKET-008) and the Flip Card (TICKET-013), so they're built first in Phase 2.

The design philosophy reserves warning-red strictly for false friends, so the badge must use the `warning-red` token and nothing else should. Category colors come from `categoryMeta` (TICKET-003) so labels and colors stay consistent across chips and filters.

## Acceptance Criteria
- [ ] `CategoryChip` renders a pill for a given `WordType` using the mapped color + `label-caps` typography (e.g. KANGO on muted green, WAGO on muted blue), with the slightly rounded `lg` (0.5rem) corner from § Shapes.
- [ ] `FalseFriendBadge` renders a warning-red marker (⚠ icon + "FALSE FRIEND"/「注意」 label variant) suitable for a card's top-right corner.
- [ ] Both components are presentational, accept props, and pull color/label from `categoryMeta` (no hard-coded hex).
- [ ] Adverb/混種語 fall back to the neutral style without error.

## Design Reference
> `docs/design-system/naruhodo_word_library/screen.png` (chips top-left of cards), `docs/design-system/naruhodo_practice_mode_back/screen.png` (漢語 chip + red "FALSE FRIEND" badge)
- **Components**: DESIGN.md § Components > Category Chips, § Components > Word Cards (False Friend Badge)
- **Tokens**: DESIGN.md § Colors (category colors, warning-red), § Typography (`label-caps`), § Shapes

## Visual Reference
A row of pills: "WAGO" (muted blue), "KANGO" (muted green), "GAIRAIGO" (muted orange), "ONOMATOPOEIA" (muted purple), "ADVERB" (neutral gray) — all uppercase, letter-spaced, small. Separately, a compact warning-red badge with a ⚠ triangle reading "FALSE FRIEND", visually distinct and clearly cautionary but not garish.

## Implementation Notes
- Key files: `components/cards/CategoryChip.tsx`, `components/cards/FalseFriendBadge.tsx`.
- Desaturated/tinted backgrounds: use a low-opacity tint of the category color with darker text for legibility (per § Components "muted ... background with dark text").
- Keep them dumb/presentational — placement (e.g. absolute top-right) is the card's responsibility.

## Testing
- Temporarily render all chip variants + the badge on a scratch route or the placeholder page; visually verify colors, casing, and rounding match the mockups.
