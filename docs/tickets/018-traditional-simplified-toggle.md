# [TICKET-018] 繁 / 簡 Chinese Meaning Toggle

## Status
`done`

## Dependencies
- Requires: #016 ✅

## Description
Add the Traditional/Simplified Chinese toggle (PRD §4.4, carried over from the Ogden site). The dataset carries both `meaning_zh_tw` and `meaning_zh_cn` for every word (and `example.zh`); this toggle switches which is shown everywhere meanings appear — Library cards, search results, and the Practice card back. The interface language stays Traditional Chinese (PRD §8); only the meaning text switches.

It extends the Settings context introduced in TICKET-017 and persists to `localStorage`.

## Acceptance Criteria
- [x] A 繁/簡 toggle renders in the Library header; its state lives in the Settings context and persists to `localStorage`.
- [x] Switching to 簡 renders `meaning_zh_cn` everywhere meanings show (cards, flip-card back); switching to 繁 renders `meaning_zh_tw`; default is 繁.
- [ ] The toggle applies consistently across Library and Practice without a reload and with no layout shift. <!-- cross-surface/no-reload verified; "no layout shift" pending manual visual check -->
- [x] The preference survives a page reload.

## Design Reference
> `docs/design-system/naruhodo_design_system/DESIGN.md`
- **Components**: DESIGN.md § Components > Toggles (understated text toggle, matching the furigana toggle)
- **Behavior**: PRD §4.4 (繁/簡 switch), §8 (UI stays Traditional Chinese)

## Visual Reference
A small "繁 / 簡" text toggle next to "Show Furigana" in the Library header, styled identically (understated, active state underlined/filled). Flipping it visibly swaps every Chinese meaning between Traditional and Simplified forms while the surrounding UI labels remain Traditional.

## Implementation Notes
- Key files: `lib/context/SettingsContext.tsx` (add `script: 'zh-tw' | 'zh-cn'`), the header toggle component, and the components that display meanings (read the active script from context).
- Centralize a `meaningFor(word, script)` helper so cards/back share one resolution path.
- Same `localStorage` SSR guard as TICKET-017.

## Testing
- `npm run dev`; toggle 繁→簡 and confirm meanings switch on cards and the practice back; reload and confirm the choice persists; confirm UI chrome stays Traditional.
