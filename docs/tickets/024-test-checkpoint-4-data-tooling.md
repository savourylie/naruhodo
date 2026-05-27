# [TICKET-024] TEST: Checkpoint 4 — Data Tooling

## Status
`pending`

## Dependencies
- Requires: #023 ✅

## Description
This is the Phase 5 gate. It verifies the import/validation pipeline reliably turns a raw frequency list into schema-valid, app-loadable word data — the mechanism that lets content scale safely toward 1000–2000 words.

The risk this guards is silent data corruption: a pipeline that emits subtly malformed JSON would break the app far downstream. Confirm validation actually rejects bad input and that good output round-trips into the running app before moving to final polish and deploy.

## Acceptance Criteria
- [ ] Running the import on a valid sample list produces JSON that validates against the zod schema and loads in the app via `lib/data.ts` with no errors.
- [ ] Deliberately malformed rows (missing field, invalid `type`, duplicate `id`) are detected and reported; they do not silently enter the output.
- [ ] Tranche assignment in the output matches the configured batch size and `freq_rank` ordering.
- [ ] The run prints an accurate summary (in / valid / rejected / per-tranche counts) and is idempotent across repeated runs.

## Implementation Notes
- This is a manual test execution ticket — no code changes unless bugs are found during testing.
- Common failure modes: schema drift between `lib/schema.ts` and the script; duplicate-id detection missing; tranche off-by-one at batch boundaries; placeholder fields not flagged for curation; non-UTF-8/encoding issues in CJK input.
- Test commands: `npm run import-words -- <sample-valid>` and `npm run import-words -- <sample-with-bad-rows>`; then load output in `npm run dev`.

## Testing
Record pass/fail per criterion. The "bad rows are rejected, not silently accepted" criterion is a hard gate. All must pass before TICKET-025.
