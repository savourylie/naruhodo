# [TICKET-025] Responsive & Motion Polish

## Status
`pending`

## Dependencies
- Requires: #024 ✅

## Description
Polish the experience to the design system's standard: mobile-first responsiveness, a smooth card-flip micro-interaction, calm focus/hover states, and motion that respects user preferences. The PRD calls for a mobile-first layout with fluid card-flip animation (§8), and `DESIGN.md` specifies near-imperceptible tactile feedback and crisp 2px focus borders (§ Elevation & Depth). This is the pass that makes the app feel like the "premium physical flashcard set" the brand promises.

## Acceptance Criteria
- [ ] All screens (Library, Practice) are fully usable on mobile: single-column grid, reduced page margins (`1rem`), mobile kanji scale, and the tranche rail collapsed to a compact control.
- [ ] The flip-card animation is smooth and consistent; `prefers-reduced-motion` users get an instant, non-animated flip and reduced transitions elsewhere.
- [ ] Interactive elements have visible, consistent focus states (crisp 2px primary border per § Elevation & Depth) and accessible hit targets; hover feedback on cards is subtle and shift-free.
- [ ] Color contrast for text/meanings/notes meets a reasonable accessibility bar on the paper background (warning-red note text remains legible).

## Design Reference
> `docs/design-system/naruhodo_design_system/DESIGN.md`
- **Style**: § Brand & Style (micro-interactions), § Elevation & Depth (tactile active state, focus), § Layout & Spacing (mobile)
- **All four screen mockups** for responsive intent.

## Visual Reference
On a phone, the Library is a clean single column with comfortable margins and the tranche selector as a compact control; Practice fills the screen with the card as the stage. Flipping a card is fluid; with reduced-motion enabled it snaps instantly. Tabbing through controls shows clear charcoal focus rings. Everything feels calm, tactile, and intentional.

## Implementation Notes
- Key files: `app/globals.css` (motion + focus utilities, `@media (prefers-reduced-motion)`), and targeted tweaks across `FlipCard`, `WordGrid`, `TrancheRail`, nav.
- Audit breakpoints against the 1024px container and the mobile specs; verify no horizontal scroll at 320–480px.
- Keep shadows minimal (tonal layers + borders) per the design philosophy.

## Testing
- `npm run dev`; test at 320/375/768/1024/1280px widths; toggle OS reduced-motion and confirm the flip respects it; tab through the UI to verify focus rings; spot-check contrast on notes/meanings.
