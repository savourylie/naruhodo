# [TICKET-023] Frequency-List Import & Validation Script

## Status
`pending`

## Dependencies
- Requires: #022 ✅ *(gate); real technical deps: #003 ✅ (schema), #004 ✅ (JSON format)*

## Description
Build the data-tooling that lets the seed dataset grow toward the PRD's 1000–2000 word target (§6, P2 §9) without hand-editing JSON by row. A Node/TypeScript CLI ingests an open frequency list, maps it into the `Word` shape, validates every row against the zod schema (TICKET-003), assigns a tranche from `freq_rank`, and writes a clean `words.json`. This turns content expansion into a repeatable, validated pipeline and addresses the PRD's open questions about sourcing and batching (§12).

This ticket is gated behind the Phase 4 checkpoint for sequencing, but technically depends only on the data model and JSON format — it can be pulled earlier if content work needs to start.

## Acceptance Criteria
- [ ] `scripts/import-words.ts` reads an input frequency list (CSV/JSON) and produces `Word[]` JSON conforming to the schema.
- [ ] Every output row is validated with the zod schema; invalid rows (missing required field, bad `type` enum, duplicate `id`, non-boolean `is_false_friend`) are reported with a clear message and excluded or fail the run.
- [ ] `tranche` is assigned from `freq_rank` using a configurable batch size (default ~200 per the tranche convention).
- [ ] The script is runnable via an npm script (e.g. `npm run import-words -- <input>`), is idempotent, and prints a summary (rows in / valid / rejected / per-tranche counts).

## Implementation Notes
- Key files: `scripts/import-words.ts`; add the npm script to `package.json`.
- Reuse `lib/schema.ts` (single source of truth) — do not redefine the shape.
- Fields the source list won't provide (`meaning_zh_tw/cn`, `note`, `is_false_friend`, `example`) should be left as safe defaults/placeholders flagged for manual curation (false friends + onomatopoeia stay hand-curated per §6); document this clearly.
- Open question (PRD §12): the specific open frequency source/license is TBD — keep the input format pluggable so the source can be swapped. Do not commit any copyrighted word table.

## Testing
- Run `npm run import-words -- <sample>` on a small sample list; confirm valid rows produce schema-conformant JSON, bad rows are reported, tranche assignment matches the batch size, and the summary is printed. Load the output through `lib/data.ts` to confirm the app accepts it.
