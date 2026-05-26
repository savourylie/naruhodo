# [TICKET-004] Seed Dataset + Data Loader

## Status
`pending`

## Dependencies
- Requires: #003 ✅

## Description
Author the seed word dataset and a typed loader so the UI has real content to render. The PRD's P0 milestone calls for "a clean seed JSON (~40–80 words spanning all categories, including several false friends)" (§9). This content is what makes the first Library and Practice screens meaningful, and it exercises every branch of the data model (false friends, onomatopoeia, all categories, examples).

The seed is hand-authored and carefully proofread per the content strategy (§6) — false friends and onomatopoeia are the product's differentiation and deserve accurate readings and notes. All seed entries are tagged `tranche: 1`.

## Acceptance Criteria
- [ ] `data/words.json` contains ~40–80 entries, each conforming to the TICKET-003 `Word` schema (validates via the zod schema with zero errors).
- [ ] Every `WordType` is represented, with at least 3 false friends (e.g. 結構/勉強/大丈夫) carrying `is_false_friend: true` and a `note` with the ⚠️ prefix, and several onomatopoeia (e.g. ぺらぺら/わくわく/ぼんやり).
- [ ] Every entry has both `meaning_zh_tw` and `meaning_zh_cn`, a `pos`, a populated `example` (`ja`/`reading`/`zh`), and a unique `id`; `audio` is `null`.
- [ ] `lib/data.ts` exports a typed loader returning `Word[]` (and helpers to get distinct tranches/categories) consumed by the rest of the app.

## Implementation Notes
- Key files: `data/words.json`, `lib/data.ts`.
- Import the JSON statically (export-safe) and cast/validate to `Word[]`; optionally run zod validation in dev only to catch authoring mistakes.
- Use the PRD §5 sample (結構/けっこう) verbatim as one entry to guarantee the §10 search acceptance test ("けっこう"/"結構"/"相當") passes.
- Set `freq_rank` to plausible ascending values; keep all `tranche: 1` for the seed.

## Testing
- Run the dev server; confirm `lib/data.ts` returns the full array with no validation errors logged.
- Grep the JSON to confirm counts: total entries, false-friend count, onomatopoeia count, and that all categories appear.
