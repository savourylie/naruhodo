# [TICKET-003] Word Data Model, TS Types & Validation Schema

## Status
`pending`

## Dependencies
- Requires: #001 ✅

## Description
Define the core data contract for the entire app — the `Word` type — exactly once, in TypeScript, with a matching runtime validation schema. The PRD calls the word JSON object "the core data contract of the whole project" (§5), so getting the shape and the category taxonomy right here unblocks the seed data, the cards, search, and the import tooling.

This ticket also resolves a taxonomy inconsistency in the source docs: PRD §5's `type` enum is `和語 | 漢語 | 外来語 | 混種語`, but the user-facing classification (§4.2) and the mockup filter chips/card tags use `和語 / 漢語 / 外来語 / 擬音語・擬態語 / 副詞・接続詞`. Because `type` drives both the card chip and the filter row, we widen the enum to the user-facing taxonomy (keeping `混種語` as a fallback value). This decision is intentional and documented in-code.

## Acceptance Criteria
- [ ] `lib/types.ts` exports a `Word` interface with all PRD §5 fields: `id`, `word`, `reading`, `type`, `pos`, `meaning_zh_tw`, `meaning_zh_cn`, `note` (string | null), `is_false_friend` (boolean), `example` (`{ ja, reading, zh }`), `freq_rank` (number), `tranche` (number), `audio` (string | null).
- [ ] `WordType` is a union/enum of `和語 | 漢語 | 外来語 | 擬音語・擬態語 | 副詞・接続詞 | 混種語`, with an in-code comment noting the reconciliation of PRD §5 vs §4.2.
- [ ] `lib/schema.ts` exports a zod schema mirroring `Word` (reused by the import script in TICKET-023); invalid objects (missing field, bad enum, non-boolean `is_false_friend`) fail validation.
- [ ] A `categoryMeta` map associates each `WordType` with its display label and design token color (wago→blue, kango→green, gairaigo→orange, onomatopoeia→purple, adverb/混種→neutral).

## Implementation Notes
- Key files: `lib/types.ts`, `lib/schema.ts`. Add `zod` as a dependency.
- Keep `categoryMeta` here (single source) so TICKET-007 chips and TICKET-011 filters both consume it.
- Derive the TS `Word` type from the zod schema (`z.infer`) OR keep them in lockstep manually — document whichever approach so they cannot diverge.
- No UI in this ticket.

## Testing
- Add a tiny throwaway script or test that parses one valid and one invalid object through the zod schema and logs pass/fail; confirm `tsc` is happy with `Word`.
