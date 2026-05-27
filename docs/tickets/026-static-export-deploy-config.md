# [TICKET-026] Static Export & Deployment Config

## Status
`pending`

## Dependencies
- Requires: #025 ✅

## Description
Finalize the build for production static hosting at `naruhodo.munch.love` (PRD §7). Confirm the Next.js static export emits a complete, self-contained `out/` (HTML, fonts, JSON, assets) that runs with no server, add proper document metadata (Traditional-Chinese `<html lang>`, title, description, favicon), and provide a 404 page. This is the last implementation ticket before the final end-to-end checkpoint.

## Acceptance Criteria
- [ ] `npm run build` produces a complete static `out/` directory that can be served by any static host (verified locally, e.g. `npx serve out`), with Library and Practice both working from the static build.
- [ ] Document metadata is set: `<html lang="zh-Hant">`, a meaningful `<title>` and description, and a favicon; Open Graph/title reflect "Naruhodo".
- [ ] A styled 404 page exists and renders within the app shell.
- [ ] Asset paths resolve correctly for the intended host (root-domain deploy `naruhodo.munch.love`); fonts and `words.json` load over the static build with no 404s in the network panel.

## Design Reference
> `docs/design-system/naruhodo_design_system/DESIGN.md` (404 should match the brand: calm, typography-first)
- **Style**: § Brand & Style

## Visual Reference
Serving `out/` locally looks identical to `npm run dev`: the Library loads with fonts and data, Practice works, navigation works — all with no backend running. Visiting an unknown path shows a calm branded 404 with a way back to the Library. The browser tab shows the "Naruhodo" title and favicon.

## Implementation Notes
- Key files: `next.config.mjs` (confirm `output: 'export'`, `images.unoptimized`, and base path if needed), `app/layout.tsx` (metadata, `lang`), `app/not-found.tsx`, `public/` (favicon).
- Root-domain deploy means no `basePath` needed; document the assumption so a subpath deploy is an easy change.
- Verify `next/font` assets and the static JSON import are emitted into `out/`.

## Testing
- `npm run build` then `npx serve out` (or any static server); click through Library + Practice, exercise search/filter/toggles/practice, watch the network panel for 404s, and visit a bad URL to see the 404 page.
