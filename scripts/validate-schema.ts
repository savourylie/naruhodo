/**
 * Sanity check for the Word zod schema (TICKET-003 testing step).
 * Run with:  npx tsx scripts/validate-schema.ts   (or: npm run validate:schema)
 *
 * Uses a relative import (not the @/ alias) so it runs under tsx without
 * needing tsconfig path resolution. Exits non-zero if anything misbehaves.
 */
import { wordSchema } from '../lib/schema';

// Valid — the canonical PRD §5 example.
const validWord = {
  id: 'w0510',
  word: '結構',
  reading: 'けっこう',
  type: '漢語',
  pos: '副詞・形容動詞',
  meaning_zh_tw: '相當地；不用了（婉拒）',
  meaning_zh_cn: '相当地；不用了（婉拒）',
  note: '⚠️ 與中文「結構」意思不同，且為多義詞，常被誤解',
  is_false_friend: true,
  example: {
    ja: 'コーヒーは結構です。',
    reading: 'コーヒーはけっこうです。',
    zh: '咖啡就不用了。',
  },
  synonyms: [
    {
      word: 'かなり',
      reading: 'かなり',
      meaning_zh_tw: '相當',
      meaning_zh_cn: '相当',
    },
  ],
  freq_rank: 510,
  tranche: 1,
  audio: null,
};

// Invalid — missing `reading`, bad `type` enum, non-boolean `is_false_friend`.
const invalidWord = {
  id: 'w9999',
  word: '間違い',
  // reading intentionally omitted
  type: '謎の分類',
  pos: '名詞',
  meaning_zh_tw: '錯誤',
  meaning_zh_cn: '错误',
  note: null,
  is_false_friend: 'yes',
  example: { ja: 'これは間違いです。', reading: 'これはまちがいです。', zh: '這是錯的。' },
  synonyms: [],
  freq_rank: 9999,
  tranche: 1,
  audio: null,
};

let ok = true;

const validResult = wordSchema.safeParse(validWord);
if (validResult.success) {
  console.log('✅ valid object passed');
} else {
  ok = false;
  console.log('❌ valid object was REJECTED (unexpected):');
  console.log(validResult.error.issues);
}

const invalidResult = wordSchema.safeParse(invalidWord);
if (!invalidResult.success) {
  console.log('✅ invalid object rejected. Issues:');
  for (const issue of invalidResult.error.issues) {
    console.log(`   - ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  }
} else {
  ok = false;
  console.log('❌ invalid object PASSED (unexpected) — schema is too loose');
}

if (!ok) {
  console.error('\nSchema validation demo FAILED.');
  process.exit(1);
}
console.log('\nAll schema checks behaved as expected.');
