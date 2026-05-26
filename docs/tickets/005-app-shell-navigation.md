# [TICKET-005] App Shell & Top Navigation

## Status
`pending`

## Dependencies
- Requires: #002 ✅

## Description
Build the global application shell: the top navigation bar and the route structure that frames every screen. The mockups show a restrained top nav — wordmark "Naruhodo" on the left, primary links (Library, Practice) center/left, and quiet settings/account affordances on the right. This establishes the two routes the rest of the app hangs off (`/` Library, `/practice` Practice) and the active-state treatment.

Per the plan's navigation reconciliation, we standardize on this top-nav shell (not the alternate left-sidebar from the Word Library mockup), and we drop the "Review" link since spaced repetition is out of scope (PRD §2 non-goals). The 繁/簡 and furigana toggles are NOT built here — they arrive in Phase 4 and live in the Library header.

## Acceptance Criteria
- [ ] A persistent top nav renders on every route: "Naruhodo" wordmark + links to Library (`/`) and Practice (`/practice`).
- [ ] The link matching the current route shows an active state (underline/weight) consistent with `DESIGN.md`.
- [ ] Navigating between Library and Practice works client-side with no full reload and no console errors.
- [ ] The shell is responsive — nav remains usable and legible at mobile width (≤480px).

## Design Reference
> `docs/design-system/naruhodo_search_filters/screen.png` and `docs/design-system/naruhodo_practice_mode_back/screen.png` (top nav: Naruhodo · Library · Practice)
- **Layout**: DESIGN.md § Layout & Spacing (`container-max` 1024px)
- **Style**: DESIGN.md § Brand & Style (restraint), § Typography (`headline-lg` wordmark)

## Visual Reference
A thin top bar on the paper background: "Naruhodo" set prominently on the left in the UI font, then "Library" and "Practice" links; the current page's link is underlined. A faint hairline divider separates the nav from content. On mobile the links remain visible/tappable. Content below is centered within the 1024px container.

## Implementation Notes
- Key files: `components/nav/TopNav.tsx`, `app/layout.tsx` (render `TopNav` above `{children}`), and stub `app/practice/page.tsx` if not present so the route resolves.
- Use `next/link` + `usePathname()` for active state (client component).
- Settings/account icons from the mockup are decorative for now — include only if trivial; the functional toggles come later.

## Testing
- `npm run dev`; click between Library and Practice, confirm active states and no reload.
- Resize to mobile width and confirm the nav is still usable.
