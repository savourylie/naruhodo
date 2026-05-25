# [TICKET-001] Project Setup — Next.js + TypeScript + Tailwind + Static Export

## Status
`pending`

## Dependencies
- Requires: None

## Description
Scaffold the Naruhodo application: a Next.js (App Router) + TypeScript project styled with Tailwind CSS and configured for a fully static export (`output: 'export'`) so it can be hosted with zero backend at `naruhodo.munch.love` (PRD §7). This is the foundation every other ticket builds on, so it must produce a clean dev server and a clean static build before anything else proceeds.

Keep this ticket to bootstrapping only — design tokens, fonts, data, and navigation arrive in later tickets. The goal is a minimal, building skeleton.

## Acceptance Criteria
- [ ] `npm run dev` starts the app and serves a styled placeholder page at `/` with no console or compile errors.
- [ ] `npm run build` completes and emits a static site to `out/` (static export enabled, no server runtime required).
- [ ] Tailwind is wired up — a Tailwind utility class applied in `app/page.tsx` visibly takes effect.
- [ ] TypeScript is configured in strict mode and `npm run build` passes type-checking.

## Implementation Notes
- Key files: `package.json`, `next.config.mjs` (set `output: 'export'`, `images.unoptimized: true` since there is no image server), `tsconfig.json` (strict), `tailwind.config.ts`, `postcss.config.mjs`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `.gitignore`.
- Initialize git in the repo root (`/Users/calvinku/FunProjects/naruhodo`) if not already a repo.
- Pin Node/Next versions in `package.json` engines for reproducible static builds.
- Do NOT use Next features incompatible with `output: 'export'` (no Route Handlers, no dynamic server rendering, no `next/image` loader). All data is local JSON loaded at build time.
- Leave `app/globals.css` minimal here; the full token layer lands in TICKET-002.

## Testing
- Run `npm run dev`, open `http://localhost:3000`, confirm the placeholder renders with a Tailwind class applied.
- Run `npm run build` and confirm `out/index.html` is generated and the command exits 0.
