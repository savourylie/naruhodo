/**
 * Runtime validation for the `Word` contract (see lib/types.ts).
 *
 * lib/types.ts holds the hand-written source of truth; this zod schema mirrors
 * it. The compile-time `Equal<>` assertions at the bottom make `tsc` fail if the
 * schema and the interface ever drift apart — so editing one without the other
 * is a build error, not a silent runtime surprise.
 *
 * Reused by the frequency-list import script (TICKET-023).
 */
import { z } from 'zod';
import type { Word, WordType } from './types';

export const wordTypeSchema = z.enum([
  '和語',
  '漢語',
  '外来語',
  '擬音語・擬態語',
  '副詞・接続詞',
  '混種語',
]);

export const exampleSchema = z.object({
  ja: z.string(),
  reading: z.string(),
  zh: z.string(),
});

export const synonymSchema = z.object({
  word: z.string(),
  reading: z.string().nullable(),
  meaning_zh_tw: z.string(),
  meaning_zh_cn: z.string(),
});

export const wordSchema = z.object({
  id: z.string(),
  word: z.string(),
  reading: z.string(),
  type: wordTypeSchema,
  pos: z.string(),
  meaning_zh_tw: z.string(),
  meaning_zh_cn: z.string(),
  note: z.string().nullable(),
  is_false_friend: z.boolean(),
  example: exampleSchema,
  synonyms: synonymSchema.array(),
  freq_rank: z.number().int().nonnegative(),
  tranche: z.number().int().nonnegative(),
  audio: z.string().nullable(),
});

/* --- Compile-time drift guards: schema ≡ hand-written types (lib/types.ts) --- */
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

// If either of these lines errors, lib/types.ts and lib/schema.ts have diverged.
type _AssertWordType = Expect<Equal<WordType, z.infer<typeof wordTypeSchema>>>;
type _AssertWord = Expect<Equal<Word, z.infer<typeof wordSchema>>>;
