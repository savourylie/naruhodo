# [TICKET-006] TEST: Checkpoint 0 — Foundation Scaffold

## Status
`pending`

## Dependencies
- Requires: #004 ✅, #005 ✅

## Description
This is the Phase 1 gate. It verifies that the project foundation — Next.js static-export scaffold, design token + font layer, the word data model and seed data, and the navigation shell — all integrate and run cleanly before any feature work begins.

Everything in Phases 2–6 assumes a building app with tokens, fonts, typed data, and routing in place. If any of those are broken or inconsistent here, fix them now; do not proceed to Phase 2 until every check passes. This checkpoint protects against compounding foundational defects (e.g. a token that never resolves, or seed data that fails validation) across dozens of later tickets.

## Acceptance Criteria
- [ ] `npm run dev` starts with no compile/console errors; `/` and `/practice` both render the top nav and route correctly.
- [ ] `npm run build` produces a static export in `out/` and exits 0 (no server-only feature usage).
- [ ] Design tokens render: paper background, charcoal text, Inter UI font, and a Noto Serif JP sample in `card-kanji` size; warning-red and the four category colors are available as utilities.
- [ ] The seed dataset loads through `lib/data.ts` and validates against the zod schema with zero errors; counts include ≥3 false friends and several onomatopoeia, all categories present.
- [ ] Active-link state works when navigating Library ↔ Practice; layout is centered within the 1024px container and usable at mobile width.

## Implementation Notes
- This is a manual test execution ticket — no code changes unless bugs are found during testing.
- Common failure modes: `next/font` not export-compatible (build fails), `output: 'export'` missing so `out/` isn't generated, Tailwind token names mismatched between `tailwind.config.ts` and usage, seed JSON failing zod (typo in a `type` enum value), `usePathname` used without `"use client"`.
- Test commands: `npm run dev`, `npm run build`, then open `out/index.html` to confirm a real static artifact.

## Testing
Record pass/fail for each acceptance criterion. Must all pass before starting TICKET-007. If the build fails, capture the error and trace it to the owning ticket (001/002) before continuing.
