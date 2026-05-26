# [TICKET-017] Furigana Toggle & Ruby Rendering

## Status
`pending`

## Dependencies
- Requires: #016 ✅

## Description
Add the furigana (振假名) toggle and the `<ruby>` rendering it controls (PRD §4.4, P1). By default the card front hides furigana — that's the whole point of "testing the reading" (§4.1). When the user flips the "Show Furigana" toggle on, the kana reading renders as ruby above the word (and above kanji in example sentences) to lower difficulty on demand.

This is the first Phase 4 feature and introduces the app-wide Settings context that TICKET-018 also uses. The toggle state persists to `localStorage` so the user's preference survives reloads.

## Acceptance Criteria
- [ ] A "Show Furigana" toggle renders in the Library header (and applies in Practice Mode); its state is stored in a Settings context and persisted to `localStorage`.
- [ ] When ON, the word's `reading` renders as `<ruby>` above the `word` on cards and the front of flip cards; when OFF (default), no furigana shows.
- [ ] Ruby also annotates the Japanese example sentence where applicable, using `ruby-text` typography.
- [ ] The preference survives a page reload and applies consistently across Library and Practice.

## Design Reference
> `docs/design-system/naruhodo_word_library/screen.png` ("Show Furigana" toggle; け っ こ う above 結構), `docs/design-system/naruhodo_design_system/DESIGN.md`
- **Components**: DESIGN.md § Components > Toggles (understated, typography-first), § Typography (`ruby-text`)
- **Behavior**: PRD §4.1 (front default no furigana), §4.4 (toggle)

## Visual Reference
A quiet text-style toggle labeled "Show Furigana" with an understated on/off treatment (underline/fill for active). With it on, small kana sit neatly above each word's kanji (e.g. けっこう above 結構) on cards and the practice front; with it off, the kanji stand alone. The toggle does not shout — it matches the typography-first restraint.

## Implementation Notes
- Key files: `components/common/Ruby.tsx`, `lib/context/SettingsContext.tsx` (new provider in `app/layout.tsx`); update `WordCard`/`FlipCard` to consume the context via their `showFurigana` prop.
- MVP ruby is whole-word: render the full `reading` over the full `word` span (precise per-kanji mora alignment is deferred — note this in code).
- Guard `localStorage` for SSR/export (read in an effect, not during render).

## Testing
- `npm run dev`; toggle furigana on/off on the Library and confirm ruby appears/disappears on cards and example sentences; enter Practice and confirm the front respects the same setting; reload and confirm persistence.
