# [TICKET-002] Design Tokens, Fonts & Global Styles

## Status
`pending`

## Dependencies
- Requires: #001 ✅

## Description
Translate the Naruhodo design system into a reusable token layer so every later UI ticket pulls from one source of truth. This encodes the colors, typography scale, spacing rhythm, and corner radii from `DESIGN.md` into the Tailwind theme, and wires the two typefaces — **Noto Serif JP** for Japanese characters and **Inter** for UI/Chinese — via `next/font`. It sits right after scaffolding because all components depend on these tokens and fonts being available.

The aesthetic is "Intellectual Restraint": off-white paper background, deep charcoal text, warning-red reserved strictly for false friends, and muted category accent colors. Establishing this correctly now prevents ad-hoc color/spacing drift later.

## Acceptance Criteria
- [ ] Tailwind theme exposes all `DESIGN.md` color tokens (e.g. `background`/paper `#FAF6ED`, `on-surface` charcoal, `warning-red`, and category colors `wago-blue` `#457B9D`, `kango-green` `#2D6A4F`, `gairaigo-orange` `#D97706`, `onomatopoeia-purple` `#7E57C2`).
- [ ] Typography utilities exist for the named scales: `card-kanji` (48px / mobile 36px), `headline-lg`, `body-lg`, `body-md`, `label-caps` (12px caps, 0.1em tracking), `japanese-reading`, `ruby-text`.
- [ ] Noto Serif JP and Inter load via `next/font` (self-hosted, export-safe); Japanese glyphs render in Noto Serif JP and UI text in Inter.
- [ ] Spacing (`container-max` 1024px, `card-padding` 3rem/mobile 1.5rem, 8px rhythm) and radius tokens (`DEFAULT` 0.25rem, `lg` 0.5rem) are available as Tailwind utilities.

## Design Reference
> `docs/design-system/naruhodo_design_system/DESIGN.md`
- **Tokens**: § Colors, § Typography (frontmatter `colors`/`typography`/`rounded`/`spacing`)
- **Style**: § Brand & Style, § Elevation & Depth, § Shapes

## Visual Reference
A placeholder page renders with the warm paper background (`#FAF6ED`), charcoal body text in Inter, and a sample Japanese word in large Noto Serif JP (`card-kanji`). A `label-caps` sample shows uppercase, letter-spaced metadata styling. Nothing should appear in pure black-on-white — the warm, low-contrast manuscript feel is visible.

## Implementation Notes
- Key files: `tailwind.config.ts` (extend `theme.colors`, `fontSize`/`fontFamily`, `spacing`, `borderRadius`), `app/globals.css` (CSS variables + base layer), `app/layout.tsx` (apply `next/font` className to `<body>`).
- Prefer CSS variables for the palette so a future dark/theme layer is feasible.
- `DESIGN.md` lists both a Material-style token block and a narrative palette; treat the narrative palette + named accent colors (paper, charcoal, warning-red, category colors) as canonical for UI.
- Keep elevation flat per § Elevation & Depth — borders (`1px solid #E7E2D4`) over shadows.

## Testing
- `npm run dev` and confirm fonts + colors render as described; inspect computed styles to verify token classes resolve.
- `npm run build` still static-exports cleanly with fonts inlined/self-hosted.
