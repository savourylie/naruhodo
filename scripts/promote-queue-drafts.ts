/**
 * Promote ranked queue items into data/words.json until a target size is met.
 *
 * This is intentionally a draft-content tool, not a native-speaker editorial
 * substitute. It creates safe, schema-complete entries from the ranked queue:
 * Japanese form/reading from the source candidates, Chinese glosses from a
 * compact translation lexicon, simple meta examples that are always grammatical,
 * and near-equivalent chips from either the lexicon or neighboring candidates.
 *
 * The first tranches can then be refined manually without reopening the scale
 * problem every time the catalog moves toward the Ogden-parity 850-word target.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import type { Word, WordSynonym, WordType } from '../lib/types';

interface QueueItem {
  word: string;
  reading: string | null;
  english_gloss: string | null;
  source_rank: number;
}

interface Sense {
  tw: string;
  syns: Array<{ word: string; reading: string | null; tw: string }>;
}

interface DraftInput {
  item: QueueItem;
  word: string;
  reading: string;
  glossParts: string[];
  glossTokens: string[];
  senseKeys: string[];
  senses: Sense[];
  meaningTw: string;
}

interface WordOverride {
  type?: WordType;
  pos?: string;
  meaning_zh_tw: string;
  synonyms: WordSynonym[];
}

const DEFAULT_TARGET = 850;

const SCRIPT_MAP = new Map(
  Object.entries({
    '這': '这',
    '個': '个',
    '們': '们',
    '嗎': '吗',
    '裡': '里',
    '裏': '里',
    '為': '为',
    '與': '与',
    '並': '并',
    '於': '于',
    '從': '从',
    '將': '将',
    '讓': '让',
    '對': '对',
    '後': '后',
    '來': '来',
    '時': '时',
    '間': '间',
    '學': '学',
    '習': '习',
    '說': '说',
    '話': '话',
    '聽': '听',
    '讀': '读',
    '寫': '写',
    '記': '记',
    '錄': '录',
    '憶': '忆',
    '認': '认',
    '識': '识',
    '覺': '觉',
    '現': '现',
    '實': '实',
    '發': '发',
    '變': '变',
    '動': '动',
    '過': '过',
    '進': '进',
    '還': '还',
    '達': '达',
    '遠': '远',
    '離': '离',
    '開': '开',
    '關': '关',
    '係': '系',
    '難': '难',
    '簡': '简',
    '單': '单',
    '廣': '广',
    '區': '区',
    '圖': '图',
    '畫': '画',
    '場': '场',
    '氣': '气',
    '義': '义',
    '務': '务',
    '責': '责',
    '條': '条',
    '件': '件',
    '選': '选',
    '擇': '择',
    '檢': '检',
    '討': '讨',
    '調': '调',
    '查': '查',
    '價': '价',
    '錢': '钱',
    '數': '数',
    '據': '据',
    '資': '资',
    '訊': '讯',
    '點': '点',
    '題': '题',
    '較': '较',
    '帶': '带',
    '應': '应',
    '當': '当',
    '衝': '冲',
    '幫': '帮',
    '護': '护',
    '標': '标',
    '準': '准',
    '鐘': '钟',
    '電': '电',
    '腦': '脑',
    '網': '网',
    '頁': '页',
    '體': '体',
    '態': '态',
    '樣': '样',
    '種': '种',
    '萬': '万',
    '舊': '旧',
    '長': '长',
    '輕': '轻',
    '馬': '马',
    '車': '车',
    '門': '门',
    '見': '见',
    '買': '买',
    '賣': '卖',
    '飲': '饮',
    '飯': '饭',
    '雖': '虽',
    '卻': '却',
    '雜': '杂',
    '樂': '乐',
    '爭': '争',
    '餘': '余',
    '產': '产',
    '業': '业',
    '醫': '医',
    '療': '疗',
    '國': '国',
    '民': '民',
  }),
);

const NORMALIZE_FORM: Record<string, string> = {
  '何れ': 'いずれ',
  '偶々': 'たまたま',
  '吃驚': 'びっくり',
  '随分': 'ずいぶん',
  '従って': 'したがって',
  '正に': 'まさに',
  '寧ろ': 'むしろ',
  '丸で': 'まるで',
  '略': 'ほぼ',
  '欧羅巴': 'ヨーロッパ',
  '先ず': 'まず',
  '所謂': 'いわゆる',
  '其れでも': 'それでも',
  '従う': 'したがう',
  '宜しい': 'よろしい',
  '其の': 'その',
  '此の': 'この',
  '為る': 'する',
  '有る': 'ある',
  '居る': 'いる',
};

const MANUAL_SENSES: Record<string, Sense> = {
  you: { tw: '你、你這個人', syns: syn('君|きみ|你', 'あなた|あなた|你') },
  protect: { tw: '保護、防守', syns: syn('守る|まもる|保護', '保護する|ほごする|保護') },
  guard: { tw: '守護、防衛', syns: syn('守る|まもる|守護', '防ぐ|ふせぐ|防止') },
  defend: { tw: '防衛、辯護', syns: syn('防衛する|ぼうえいする|防衛', '守る|まもる|保護') },
  keep: { tw: '保持、遵守', syns: syn('保つ|たもつ|保持', '守る|まもる|遵守') },
  obey: { tw: '服從、遵守', syns: syn('従う|したがう|服從', '守る|まもる|遵守') },
  follow: { tw: '跟隨、遵循', syns: syn('ついて行く|ついていく|跟隨', '従う|したがう|遵循') },
  simultaneous: { tw: '同時、同步', syns: syn('同時に|どうじに|同時', '一緒に|いっしょに|一起') },
  concurrent: { tw: '同時發生', syns: syn('同時|どうじ|同時', '並行|へいこう|並行') },
  synchronous: { tw: '同步的', syns: syn('同期|どうき|同步', '同時|どうじ|同時') },
  turn: { tw: '轉向、輪流', syns: syn('向く|むく|朝向', '回す|まわす|轉動') },
  face: { tw: '面向、臉', syns: syn('向く|むく|面向', '顔|かお|臉') },
  point: { tw: '指向、要點', syns: syn('指す|さす|指向', '要点|ようてん|要點') },
  aim: { tw: '瞄準、目標', syns: syn('狙う|ねらう|瞄準', '目指す|めざす|以...為目標') },
  direct: { tw: '直接、指示', syns: syn('直接|ちょくせつ|直接', '向ける|むける|指向') },
  however: { tw: '但是、然而', syns: syn('しかし|しかし|但是', 'でも|でも|可是') },
  nevertheless: { tw: '儘管如此', syns: syn('それでも|それでも|即使如此', 'だが|だが|但是') },
  still: { tw: '仍然、依然', syns: syn('まだ|まだ|還', 'なお|なお|仍然') },
  place: { tw: '地方、場所', syns: syn('場所|ばしょ|地方', '所|ところ|地方') },
  spot: { tw: '地點、場所', syns: syn('地点|ちてん|地點', '場所|ばしょ|場所') },
  space: { tw: '空間', syns: syn('空間|くうかん|空間', '場所|ばしょ|地方') },
  field: { tw: '領域、田地', syns: syn('分野|ぶんや|領域', '畑|はたけ|田地') },
  realm: { tw: '領域、範圍', syns: syn('分野|ぶんや|領域', '範囲|はんい|範圍') },
  occasion: { tw: '場合、時機', syns: syn('場合|ばあい|場合', '機会|きかい|機會') },
  situation: { tw: '情況、局面', syns: syn('状況|じょうきょう|情況', '場面|ばめん|場面') },
  which: { tw: '哪一個', syns: syn('どれ|どれ|哪一個', 'どちら|どちら|哪邊') },
  where: { tw: '哪裡', syns: syn('どこ|どこ|哪裡', '場所|ばしょ|地方') },
  who: { tw: '誰', syns: syn('誰|だれ|誰', 'どなた|どなた|哪位') },
  all: { tw: '全部、所有', syns: syn('全部|ぜんぶ|全部', 'すべて|すべて|全部') },
  anyway: { tw: '總之、無論如何', syns: syn('とにかく|とにかく|總之', 'いずれにせよ|いずれにせよ|無論如何') },
  target: { tw: '對象、目標', syns: syn('目標|もくひょう|目標', '相手|あいて|對象') },
  object: { tw: '物體、對象', syns: syn('物|もの|物體', '対象|たいしょう|對象') },
  subject: { tw: '主題、對象', syns: syn('主題|しゅだい|主題', '対象|たいしょう|對象') },
  before: { tw: '以前、之前', syns: syn('前|まえ|之前', '以前|いぜん|以前') },
  prior: { tw: '先前、之前', syns: syn('前|まえ|之前', '先|さき|先前') },
  past: { tw: '過去', syns: syn('過去|かこ|過去', '昔|むかし|以前') },
  confirmation: { tw: '確認', syns: syn('確認|かくにん|確認', 'チェック|チェック|檢查') },
  verification: { tw: '驗證、確認', syns: syn('確認|かくにん|確認', '検証|けんしょう|驗證') },
  check: { tw: '檢查、確認', syns: syn('確認|かくにん|確認', '調べる|しらべる|檢查') },
  number: { tw: '數量、數字', syns: syn('数|かず|數量', '数字|すうじ|數字') },
  amount: { tw: '數量、程度', syns: syn('量|りょう|數量', '程度|ていど|程度') },
  state: { tw: '陳述、狀態', syns: syn('述べる|のべる|陳述', '状態|じょうたい|狀態') },
  express: { tw: '表達、表示', syns: syn('表す|あらわす|表達', '伝える|つたえる|傳達') },
  tell: { tw: '告訴、說', syns: syn('言う|いう|說', '伝える|つたえる|告訴') },
  mention: { tw: '提到、提及', syns: syn('述べる|のべる|提到', '言及する|げんきゅうする|提及') },
  notice: { tw: '注意到、察覺', syns: syn('気づく|きづく|察覺', '分かる|わかる|明白') },
  realize: { tw: '理解、察覺', syns: syn('気づく|きづく|察覺', '理解する|りかいする|理解') },
  aware: { tw: '意識到', syns: syn('気づく|きづく|察覺', '意識する|いしきする|意識到') },
  each: { tw: '彼此、各自', syns: syn('互いに|たがいに|彼此', 'それぞれ|それぞれ|各自') },
  other: { tw: '其他、對方', syns: syn('ほか|ほか|其他', '相手|あいて|對方') },
  difference: { tw: '差異、不同', syns: syn('違い|ちがい|差異', '差|さ|差別') },
  distinction: { tw: '區別、差異', syns: syn('区別|くべつ|區別', '違い|ちがい|差異') },
  mistake: { tw: '錯誤', syns: syn('間違い|まちがい|錯誤', '誤り|あやまり|錯誤') },
  memory: { tw: '記憶、回憶', syns: syn('記憶|きおく|記憶', '思い出|おもいで|回憶') },
  recollection: { tw: '回憶、追憶', syns: syn('思い出|おもいで|回憶', '記憶|きおく|記憶') },
  father: { tw: '父親', syns: syn('父|ちち|父親', 'お父さん|おとうさん|爸爸') },
  advance: { tw: '前進、推進', syns: syn('進む|すすむ|前進', '進める|すすめる|推進') },
  proceed: { tw: '進行、前進', syns: syn('進む|すすむ|前進', '行う|おこなう|進行') },
  progress: { tw: '進展、進步', syns: syn('進歩|しんぽ|進步', '発展|はってん|發展') },
  promote: { tw: '促進、升遷', syns: syn('促進する|そくしんする|促進', '高める|たかめる|提高') },
  exist: { tw: '存在、在', syns: syn('ある|ある|存在', 'いる|いる|在') },
  activity: { tw: '活動', syns: syn('活動|かつどう|活動', '行動|こうどう|行動') },
  action: { tw: '行動、動作', syns: syn('行動|こうどう|行動', '動き|うごき|動作') },
  operation: { tw: '運作、操作', syns: syn('運用|うんよう|運用', '操作|そうさ|操作') },
  case: { tw: '情況、案例', syns: syn('場合|ばあい|情況', 'ケース|ケース|案例') },
  expectation: { tw: '期待、預期', syns: syn('期待|きたい|期待', '予想|よそう|預想') },
  hope: { tw: '希望、期待', syns: syn('希望|きぼう|希望', '期待|きたい|期待') },
  fact: { tw: '事實', syns: syn('事実|じじつ|事實', '本当|ほんとう|真實') },
  truth: { tw: '真實、事實', syns: syn('真実|しんじつ|真實', '事実|じじつ|事實') },
  reality: { tw: '現實', syns: syn('現実|げんじつ|現實', '実際|じっさい|實際') },
  earth: { tw: '地球、大地', syns: syn('地球|ちきゅう|地球', '大地|だいち|大地') },
  draw: { tw: '畫、描寫', syns: syn('描く|えがく|描繪', '書く|かく|書寫') },
  paint: { tw: '畫畫、塗', syns: syn('描く|えがく|畫', '塗る|ぬる|塗') },
  describe: { tw: '描述、描寫', syns: syn('描写する|びょうしゃする|描寫', '説明する|せつめいする|說明') },
  imagine: { tw: '想像', syns: syn('想像する|そうぞうする|想像', '思い浮かべる|おもいうかべる|想起') },
  wonderful: { tw: '很棒、精彩', syns: syn('素晴らしい|すばらしい|很棒', 'すごい|すごい|厲害') },
  splendid: { tw: '出色、華麗', syns: syn('見事|みごと|出色', '素晴らしい|すばらしい|很棒') },
  thinking: { tw: '想法、思考', syns: syn('考え|かんがえ|想法', '思考|しこう|思考') },
  thought: { tw: '想法、思想', syns: syn('考え|かんがえ|想法', '思い|おもい|想法') },
  view: { tw: '觀點、看法', syns: syn('見方|みかた|看法', '考え|かんがえ|想法') },
  opinion: { tw: '意見、看法', syns: syn('意見|いけん|意見', '考え|かんがえ|想法') },
  believe: { tw: '相信', syns: syn('信じる|しんじる|相信', '信用する|しんようする|信任') },
  trust: { tw: '信任、相信', syns: syn('信頼する|しんらいする|信任', '信じる|しんじる|相信') },
  chance: { tw: '偶然、機會', syns: syn('偶然|ぐうぜん|偶然', 'たまたま|たまたま|碰巧') },
  accident: { tw: '偶然、事故', syns: syn('偶然|ぐうぜん|偶然', '事故|じこ|事故') },
  face_part: { tw: '臉、表面', syns: syn('顔|かお|臉', '表面|ひょうめん|表面') },
  consciousness: { tw: '意識', syns: syn('意識|いしき|意識', '自覚|じかく|自覺') },
  behavior: { tw: '行動、行為', syns: syn('行動|こうどう|行動', '振る舞い|ふるまい|行為') },
  surprise: { tw: '驚訝', syns: syn('驚き|おどろき|驚訝', 'びっくり|びっくり|吃驚') },
  clear: { tw: '清楚、明顯', syns: syn('明らか|あきらか|明顯', 'はっきり|はっきり|清楚') },
  obvious: { tw: '明顯', syns: syn('明らか|あきらか|明顯', '当然|とうぜん|當然') },
  land: { tw: '土地、陸地', syns: syn('土地|とち|土地', '地面|じめん|地面') },
  soil: { tw: '土壤、土地', syns: syn('土|つち|土', '土地|とち|土地') },
  evaluation: { tw: '評價、評估', syns: syn('評価|ひょうか|評價', '判断|はんだん|判斷') },
  assessment: { tw: '評估、評價', syns: syn('評価|ひょうか|評價', '査定|さてい|評估') },
  limit: { tw: '限制、限度', syns: syn('限る|かぎる|限制', '制限する|せいげんする|限制') },
  detailed: { tw: '詳細的', syns: syn('詳しい|くわしい|詳細', '細かい|こまかい|細緻') },
  position: { tw: '位置、立場', syns: syn('位置|いち|位置', '立場|たちば|立場') },
  standpoint: { tw: '立場、觀點', syns: syn('立場|たちば|立場', '見方|みかた|看法') },
  based: { tw: '基於、根據', syns: syn('基づく|もとづく|基於', 'よる|よる|依據') },
  pause: { tw: '間隔、停頓', syns: syn('間|ま|間隔', '休み|やすみ|休息') },
  ride: { tw: '搭乘、載', syns: syn('乗せる|のせる|載', '乗る|のる|搭乘') },
  load: { tw: '裝載、負荷', syns: syn('積む|つむ|裝載', '乗せる|のせる|載') },
  usual: { tw: '平常的', syns: syn('普段|ふだん|平常', 'いつも|いつも|總是') },
  normal: { tw: '普通、正常', syns: syn('普通|ふつう|普通', '通常|つうじょう|通常') },
  repeat: { tw: '重複', syns: syn('繰り返す|くりかえす|重複', '反復する|はんぷくする|反覆') },
  effort: { tw: '努力', syns: syn('努力|どりょく|努力', '頑張り|がんばり|努力') },
  increase: { tw: '增加、上升', syns: syn('増える|ふえる|增加', '増加|ぞうか|增加') },
  growth: { tw: '成長、增加', syns: syn('成長|せいちょう|成長', '増加|ぞうか|增加') },
  decision: { tw: '判斷、決定', syns: syn('判断|はんだん|判斷', '決定|けってい|決定') },
  mysterious: { tw: '不可思議、神秘', syns: syn('不思議|ふしぎ|不可思議', '神秘的|しんぴてき|神秘') },
  tea: { tw: '茶', syns: syn('お茶|おちゃ|茶', '茶|ちゃ|茶') },
  touch: { tw: '觸碰、接觸', syns: syn('触れる|ふれる|接觸', '触る|さわる|摸') },
  people: { tw: '人民、人們', syns: syn('人々|ひとびと|人們', '国民|こくみん|國民') },
  nation: { tw: '國民、國家', syns: syn('国民|こくみん|國民', '国|くに|國家') },
  citizen: { tw: '公民、國民', syns: syn('国民|こくみん|國民', '市民|しみん|市民') },
  very: { tw: '非常、相當', syns: syn('とても|とても|非常', 'ずいぶん|ずいぶん|相當') },
  kill: { tw: '殺、殺死', syns: syn('殺す|ころす|殺死', '命を奪う|いのちをうばう|奪去生命') },
  suppress: { tw: '壓抑、抑制', syns: syn('抑える|おさえる|抑制', '殺す|ころす|壓住') },
  feature: { tw: '特徵、特色', syns: syn('特徴|とくちょう|特徵', '特色|とくしょく|特色') },
  god: { tw: '神、神明', syns: syn('神|かみ|神', '神様|かみさま|神明') },
  discovery: { tw: '發現', syns: syn('発見|はっけん|發現', '見つけること|みつけること|找到') },
  consultation: { tw: '商量、諮詢', syns: syn('相談|そうだん|商量', '話し合い|はなしあい|討論') },
  sudden: { tw: '突然', syns: syn('突然|とつぜん|突然', '急に|きゅうに|忽然') },
  therefore: { tw: '因此、所以', syns: syn('したがって|したがって|因此', 'だから|だから|所以') },
  lose: { tw: '失去、遺失', syns: syn('失う|うしなう|失去', 'なくす|なくす|弄丟') },
  differ: { tw: '不同、相異', syns: syn('異なる|ことなる|不同', '違う|ちがう|不同') },
  new: { tw: '新的', syns: syn('新しい|あたらしい|新的', '新た|あらた|新的') },
  reach: { tw: '到達、達到', syns: syn('至る|いたる|到達', '届く|とどく|到達') },
  variety: { tw: '種類、多樣', syns: syn('種類|しゅるい|種類', 'タイプ|タイプ|類型') },
  goods: { tw: '商品、貨品', syns: syn('商品|しょうひん|商品', '品物|しなもの|物品') },
  chest: { tw: '胸、胸口', syns: syn('胸|むね|胸', '心|こころ|心') },
  materials: { tw: '材料、素材', syns: syn('材料|ざいりょう|材料', '素材|そざい|素材') },
  spread: { tw: '擴展、蔓延', syns: syn('広がる|ひろがる|擴展', '広める|ひろめる|推廣') },
  exercise: { tw: '運動、練習', syns: syn('運動|うんどう|運動', '練習|れんしゅう|練習') },
  continue: { tw: '繼續、貫通', syns: syn('続ける|つづける|繼續', '通す|とおす|貫通') },
  life: { tw: '生命、人生', syns: syn('命|いのち|生命', '人生|じんせい|人生') },
  flow: { tw: '流動、趨勢', syns: syn('流れ|ながれ|流動', '動き|うごき|動向') },
  grow: { tw: '成長、培育', syns: syn('育つ|そだつ|成長', '成長する|せいちょうする|成長') },
  horse: { tw: '馬', syns: syn('馬|うま|馬', '馬匹|ばひつ|馬匹') },
  character: { tw: '性格、特性', syns: syn('性格|せいかく|性格', '性質|せいしつ|性質') },
  development: { tw: '發展、成長', syns: syn('発展|はってん|發展', '成長|せいちょう|成長') },
  overseas: { tw: '海外、國外', syns: syn('海外|かいがい|海外', '外国|がいこく|外國') },
  imagination: { tw: '想像', syns: syn('想像|そうぞう|想像', '空想|くうそう|空想') },
  society: { tw: '社會、世間', syns: syn('社会|しゃかい|社會', '世の中|よのなか|世間') },
  similar: { tw: '相同、類似', syns: syn('同様|どうよう|同樣', '似ている|にている|相似') },
  responsibility: { tw: '責任', syns: syn('責任|せきにん|責任', '義務|ぎむ|義務') },
  choice: { tw: '選擇', syns: syn('選択|せんたく|選擇', '選ぶこと|えらぶこと|選擇') },
  decrease: { tw: '減少', syns: syn('減る|へる|減少', '少なくなる|すくなくなる|變少') },
  article: { tw: '文章、報導', syns: syn('記事|きじ|報導', '文章|ぶんしょう|文章') },
  meet: { tw: '遇見、相遇', syns: syn('出会う|であう|遇見', '会う|あう|見面') },
  condition: { tw: '條件、狀態', syns: syn('条件|じょうけん|條件', '状態|じょうたい|狀態') },
  interest: { tw: '關心、興趣', syns: syn('関心|かんしん|關心', '興味|きょうみ|興趣') },
  equivalent: { tw: '相當、等同', syns: syn('相当|そうとう|相當', '等しい|ひとしい|相等') },
  examination: { tw: '檢討、調查', syns: syn('検討|けんとう|檢討', '調査|ちょうさ|調查') },
  occupy: { tw: '佔據、占有', syns: syn('占める|しめる|佔據', '取る|とる|取得') },
  exactly: { tw: '正是、完全', syns: syn('まさに|まさに|正是', 'ちょうど|ちょうど|剛好') },
  player: { tw: '選手、玩家', syns: syn('選手|せんしゅ|選手', 'プレーヤー|プレーヤー|玩家') },
  investigation: { tw: '調查', syns: syn('調査|ちょうさ|調查', '検査|けんさ|檢查') },
  part: { tw: '部分、份量', syns: syn('部分|ぶぶん|部分', '分|ぶん|份') },
  announcement: { tw: '發表、公告', syns: syn('発表|はっぴょう|發表', '知らせ|しらせ|通知') },
  rather: { tw: '倒不如、反而', syns: syn('むしろ|むしろ|反而', 'かえって|かえって|反倒') },
  completely: { tw: '完全地', syns: syn('完全に|かんぜんに|完全地', 'まるで|まるで|彷彿') },
  almost: { tw: '幾乎、大約', syns: syn('ほぼ|ほぼ|幾乎', 'だいたい|だいたい|大約') },
  letter: { tw: '文字、字母', syns: syn('文字|もじ|文字', '字|じ|字') },
  role: { tw: '角色、職責', syns: syn('役割|やくわり|角色', '役目|やくめ|職責') },
  individual: { tw: '個人', syns: syn('個人|こじん|個人', '一人|ひとり|一個人') },
  intense: { tw: '激烈、強烈', syns: syn('激しい|はげしい|激烈', '強い|つよい|強烈') },
  ball: { tw: '球', syns: syn('ボール|ボール|球', '球|たま|球') },
  boy: { tw: '少年、男孩', syns: syn('少年|しょうねん|少年', '男の子|おとこのこ|男孩') },
  handle: { tw: '處理、操作', syns: syn('扱う|あつかう|處理', '処理する|しょりする|處理') },
  europe: { tw: '歐洲', syns: syn('ヨーロッパ|ヨーロッパ|歐洲', '欧州|おうしゅう|歐洲') },
  unexpected: { tw: '意外、出乎意料', syns: syn('意外|いがい|意外', '思いがけない|おもいがけない|沒想到') },
  government: { tw: '政府', syns: syn('政府|せいふ|政府', '行政|ぎょうせい|行政') },
  divide: { tw: '分開、分類', syns: syn('分ける|わける|分開', '分割する|ぶんかつする|分割') },
};

const PHRASE_ALIASES: Record<string, keyof typeof MANUAL_SENSES> = {
  'same time': 'simultaneous',
  'at any rate': 'anyway',
  'in any case': 'anyway',
  'to be based': 'based',
  'by chance': 'chance',
  'by accident': 'chance',
  'as a matter of fact': 'fact',
  'to tell you the truth': 'fact',
  'to lose': 'lose',
  'to kill': 'kill',
  'to touch': 'touch',
  'to draw': 'draw',
  'to paint': 'paint',
  'to believe': 'believe',
  'to protect': 'protect',
  'to guard': 'guard',
  'to defend': 'defend',
  'to follow': 'follow',
  'to obey': 'obey',
  'to repeat': 'repeat',
  'to decrease': 'decrease',
  'to meet': 'meet',
  'to handle': 'handle',
  'to divide': 'divide',
  'to advance': 'advance',
  'to proceed': 'proceed',
  'to increase': 'increase',
  'to differ': 'differ',
  'to reach': 'reach',
  'to spread': 'spread',
  'to continue': 'continue',
  'to grow': 'grow',
  'to occupy': 'occupy',
  'to state': 'state',
  'to express': 'express',
  'to tell': 'tell',
  'to mention': 'mention',
  'to notice': 'notice',
  'to realize': 'realize',
  'to realise': 'realize',
  'to become aware': 'aware',
};

const EXTRA_SENSES: Record<string, Sense> = {
  plan: { tw: '計畫、打算', syns: syn('計画|けいかく|計畫', '予定|よてい|預定') },
  design: { tw: '設計、構想', syns: syn('設計|せっけい|設計', '構想|こうそう|構想') },
  feeling: { tw: '感覺、心情', syns: syn('気持ち|きもち|心情', '感覚|かんかく|感覺') },
  impression: { tw: '印象、感動', syns: syn('印象|いんしょう|印象', '感動|かんどう|感動') },
  sense: { tw: '感覺、意識', syns: syn('感覚|かんかく|感覺', '意識|いしき|意識') },
  age: { tw: '年齡', syns: syn('年齢|ねんれい|年齡', '歳|とし|年歲') },
  none: { tw: '沒有、無', syns: syn('なし|なし|沒有', 'ない|ない|沒有') },
  patient: { tw: '患者、病人', syns: syn('患者|かんじゃ|患者', '病人|びょうにん|病人') },
  shoulder: { tw: '肩膀', syns: syn('肩|かた|肩膀', '肩先|かたさき|肩頭') },
  smell: { tw: '氣味、味道', syns: syn('匂い|におい|氣味', '香り|かおり|香氣') },
  knowledge: { tw: '知識', syns: syn('知識|ちしき|知識', '知ること|しること|知道') },
  solution: { tw: '解決、答案', syns: syn('解決|かいけつ|解決', '答え|こたえ|答案') },
  success: { tw: '成功', syns: syn('成功|せいこう|成功', 'うまくいくこと|うまくいくこと|順利') },
  cooperation: { tw: '合作、協力', syns: syn('協力|きょうりょく|合作', '手伝い|てつだい|幫忙') },
  report: { tw: '報告、報導', syns: syn('報告|ほうこく|報告', '知らせ|しらせ|消息') },
  movement: { tw: '移動、動作', syns: syn('移動|いどう|移動', '動き|うごき|動作') },
  respond: { tw: '回應、對應', syns: syn('応じる|おうじる|回應', '対応する|たいおうする|對應') },
  tear: { tw: '眼淚', syns: syn('涙|なみだ|眼淚', '泣くこと|なくこと|哭') },
  expression: { tw: '表情、表達', syns: syn('表情|ひょうじょう|表情', '表現|ひょうげん|表達') },
  order: { tw: '順序、命令', syns: syn('順番|じゅんばん|順序', '命令|めいれい|命令') },
  easy: { tw: '輕鬆、容易', syns: syn('楽|らく|輕鬆', '簡単|かんたん|簡單') },
  waste: { tw: '浪費、無用', syns: syn('無駄|むだ|浪費', 'だめ|だめ|不行') },
  love: { tw: '愛、喜愛', syns: syn('愛|あい|愛', '好き|すき|喜歡') },
  hardship: { tw: '辛苦、勞苦', syns: syn('苦労|くろう|辛苦', '大変|たいへん|辛苦') },
  claim: { tw: '主張、要求', syns: syn('主張|しゅちょう|主張', '意見|いけん|意見') },
  worry: { tw: '煩惱、擔心', syns: syn('悩む|なやむ|煩惱', '心配|しんぱい|擔心') },
  discussion: { tw: '討論、議論', syns: syn('議論|ぎろん|討論', '話し合い|はなしあい|討論') },
  record: { tw: '記錄', syns: syn('記録|きろく|記錄', 'メモ|メモ|筆記') },
  active: { tw: '積極的、活躍', syns: syn('積極的|せっきょくてき|積極', '活発|かっぱつ|活躍') },
  hit: { tw: '擊中、碰到', syns: syn('当てる|あてる|擊中', '当たる|あたる|碰到') },
  beat: { tw: '拍打、敲', syns: syn('叩く|たたく|敲打', '打つ|うつ|打') },
  institution: { tw: '制度、機構', syns: syn('制度|せいど|制度', '仕組み|しくみ|機制') },
  tendency: { tw: '傾向、趨勢', syns: syn('傾向|けいこう|傾向', '流れ|ながれ|趨勢') },
  question: { tw: '疑問、問題', syns: syn('疑問|ぎもん|疑問', '質問|しつもん|問題') },
  support: { tw: '支援、支撐', syns: syn('支える|ささえる|支撐', '助ける|たすける|幫助') },
  help: { tw: '幫助、援助', syns: syn('助ける|たすける|幫助', '手伝う|てつだう|幫忙') },
  right: { tw: '權利、正確', syns: syn('権利|けんり|權利', '正しい|ただしい|正確') },
  calculation: { tw: '計算', syns: syn('計算|けいさん|計算', '数えること|かぞえること|計數') },
  pain: { tw: '疼痛、痛苦', syns: syn('痛み|いたみ|疼痛', '苦しみ|くるしみ|痛苦') },
  satisfaction: { tw: '理解、接受', syns: syn('納得|なっとく|接受', '理解|りかい|理解') },
  organization: { tw: '組織、團體', syns: syn('組織|そしき|組織', '団体|だんたい|團體') },
  ability: { tw: '能力、本事', syns: syn('能力|のうりょく|能力', '力|ちから|力量') },
  note: { tw: '註記、注意', syns: syn('注|ちゅう|註記', 'メモ|メモ|筆記') },
  charm: { tw: '魅力', syns: syn('魅力|みりょく|魅力', '引力|いんりょく|吸引力') },
  breath: { tw: '呼吸、氣息', syns: syn('息|いき|呼吸', '呼吸|こきゅう|呼吸') },
  instruction: { tw: '指導、教導', syns: syn('指導|しどう|指導', '教えること|おしえること|教導') },
  value: { tw: '價值', syns: syn('価値|かち|價值', '大切さ|たいせつさ|重要性') },
  team: { tw: '團隊', syns: syn('チーム|チーム|團隊', '組|くみ|小組') },
  member: { tw: '成員、會員', syns: syn('メンバー|メンバー|成員', '仲間|なかま|夥伴') },
  group: { tw: '群組、團體', syns: syn('グループ|グループ|群組', '団体|だんたい|團體') },
  energy: { tw: '能量、精力', syns: syn('エネルギー|エネルギー|能量', '力|ちから|力量') },
  professional: { tw: '專業人士', syns: syn('プロ|プロ|專家', '専門家|せんもんか|專家') },
  ski: { tw: '滑雪', syns: syn('スキー|スキー|滑雪', '雪滑り|ゆきすべり|滑雪') },
  game: { tw: '遊戲、比賽', syns: syn('ゲーム|ゲーム|遊戲', '試合|しあい|比賽') },
  wine: { tw: '葡萄酒', syns: syn('ワイン|ワイン|葡萄酒', '酒|さけ|酒') },
  drama: { tw: '戲劇、連續劇', syns: syn('ドラマ|ドラマ|戲劇', '劇|げき|戲劇') },
  beer: { tw: '啤酒', syns: syn('ビール|ビール|啤酒', '酒|さけ|酒') },
  video: { tw: '影片、錄影', syns: syn('ビデオ|ビデオ|影片', '動画|どうが|影片') },
  plus: { tw: '加號、加上', syns: syn('プラス|プラス|加上', '足すこと|たすこと|相加') },
  plenty: { tw: '充足、大量', syns: syn('たっぷり|たっぷり|充足', '十分|じゅうぶん|充分') },
  mom: { tw: '媽媽', syns: syn('ママ|ママ|媽媽', 'お母さん|おかあさん|媽媽') },
  card: { tw: '卡片、卡', syns: syn('カード|カード|卡片', '札|ふだ|牌卡') },
  set: { tw: '組合、設定', syns: syn('セット|セット|組合', '組|くみ|組') },
  style: { tw: '風格、樣式', syns: syn('スタイル|スタイル|風格', '型|かた|樣式') },
  tent: { tw: '帳篷', syns: syn('テント|テント|帳篷', 'キャンプの幕|キャンプのまく|露營帳') },
  constitution: { tw: '憲法、章程', syns: syn('憲法|けんぽう|憲法', '法|ほう|法律') },
  rapid: { tw: '快速、急速', syns: syn('急速|きゅうそく|快速', '速い|はやい|快') },
  burn: { tw: '燃燒', syns: syn('燃える|もえる|燃燒', '焼ける|やける|燃燒') },
  end: { tw: '末端、結尾', syns: syn('末|すえ|末端', '終わり|おわり|結尾') },
  stomach: { tw: '胃', syns: syn('胃|い|胃', 'お腹|おなか|肚子') },
  bag: { tw: '袋子', syns: syn('袋|ふくろ|袋子', 'バッグ|バッグ|包包') },
  medical: { tw: '醫療', syns: syn('医療|いりょう|醫療', '治療|ちりょう|治療') },
  board: { tw: '板子、看板', syns: syn('板|いた|板子', 'ボード|ボード|板') },
  boast: { tw: '自豪、炫耀', syns: syn('自慢|じまん|自豪', '誇ること|ほこること|自豪') },
  economy: { tw: '經濟、景氣', syns: syn('景気|けいき|景氣', '経済|けいざい|經濟') },
  side: { tw: '旁邊、側面', syns: syn('脇|わき|旁邊', '横|よこ|旁邊') },
  prediction: { tw: '預測、預想', syns: syn('予測|よそく|預測', '予想|よそう|預想') },
  lack: { tw: '缺少、欠缺', syns: syn('欠ける|かける|缺少', '足りない|たりない|不足') },
  dislike: { tw: '討厭、不喜歡', syns: syn('嫌う|きらう|討厭', '嫌い|きらい|討厭') },
  fly: { tw: '飛、使飛走', syns: syn('飛ばす|とばす|使飛', '飛ぶ|とぶ|飛') },
  unique: { tw: '獨特', syns: syn('独特|どくとく|獨特', '特別|とくべつ|特別') },
  stay: { tw: '停留、滯在', syns: syn('滞在|たいざい|停留', '泊まる|とまる|住宿') },
  debt: { tw: '借款、債務', syns: syn('借金|しゃっきん|借款', '負債|ふさい|債務') },
  moon: { tw: '月亮', syns: syn('月|つき|月亮', '月光|げっこう|月光') },
  month: { tw: '月份、一個月', syns: syn('月|つき|月份', '一か月|いっかげつ|一個月') },
  moved: { tw: '感動、受感動', syns: syn('感動|かんどう|感動', '感激|かんげき|感激') },
  excitement: { tw: '興奮、激動', syns: syn('興奮|こうふん|興奮', '感動|かんどう|感動') },
  passion: { tw: '熱情、激情', syns: syn('情熱|じょうねつ|熱情', '熱意|ねつい|熱心') },
  implementation: { tw: '實現、實施', syns: syn('実現|じつげん|實現', '実施|じっし|實施') },
  materialization: { tw: '具體化、實現', syns: syn('具体化|ぐたいか|具體化', '実現|じつげん|實現') },
  realization: { tw: '實現、領悟', syns: syn('実現|じつげん|實現', '達成|たっせい|達成') },
  idiot: { tw: '笨蛋、傻瓜', syns: syn('馬鹿|ばか|笨蛋', '阿呆|あほ|傻瓜') },
  fool: { tw: '傻瓜、愚者', syns: syn('馬鹿|ばか|笨蛋', '愚か者|おろかもの|愚者') },
  stupid: { tw: '愚蠢、笨', syns: syn('愚か|おろか|愚蠢', '馬鹿|ばか|笨蛋') },
  mainly: { tw: '主要地、大多', syns: syn('主に|おもに|主要地', '主として|しゅとして|主要地') },
  mostly: { tw: '大多、主要', syns: syn('たいてい|たいてい|大多', '主に|おもに|主要地') },
  comparison: { tw: '比較', syns: syn('比較|ひかく|比較', '比べること|くらべること|比較') },
  sweat: { tw: '汗', syns: syn('汗|あせ|汗', '汗水|あせみず|汗水') },
  perspiration: { tw: '汗、出汗', syns: syn('汗|あせ|汗', '発汗|はっかん|出汗') },
  joy: { tw: '喜悅、高興', syns: syn('喜び|よろこび|喜悅', '嬉しさ|うれしさ|高興') },
  delight: { tw: '喜悅、快樂', syns: syn('喜び|よろこび|喜悅', '楽しみ|たのしみ|快樂') },
  association: { tw: '交往、關聯', syns: syn('付き合い|つきあい|交往', '関係|かんけい|關係') },
  socializing: { tw: '社交、交際', syns: syn('交際|こうさい|交際', '付き合い|つきあい|交往') },
  damage: { tw: '損害、受害', syns: syn('被害|ひがい|受害', '損害|そんがい|損害') },
  injury: { tw: '傷害、損傷', syns: syn('けが|けが|受傷', '損傷|そんしょう|損傷') },
  cherry: { tw: '櫻花、櫻樹', syns: syn('桜|さくら|櫻花', '桜の花|さくらのはな|櫻花') },
  representation: { tw: '代表、代表性', syns: syn('代表|だいひょう|代表', '代理|だいり|代理') },
  representative: { tw: '代表、代表者', syns: syn('代表者|だいひょうしゃ|代表者', '代表|だいひょう|代表') },
  opponent: { tw: '對手、敵手', syns: syn('敵|てき|敵人', '相手|あいて|對手') },
  rival: { tw: '競爭對手', syns: syn('ライバル|ライバル|競爭對手', '敵|てき|敵手') },
  enemy: { tw: '敵人', syns: syn('敵|てき|敵人', '敵対者|てきたいしゃ|敵對者') },
  festival: { tw: '祭典、節慶', syns: syn('祭り|まつり|祭典', '祭典|さいてん|祭典') },
  sharp: { tw: '鋒利、敏銳', syns: syn('鋭い|するどい|敏銳', '切れる|きれる|鋒利') },
  machine: { tw: '機械', syns: syn('機械|きかい|機械', '装置|そうち|裝置') },
  mechanism: { tw: '機制、機械裝置', syns: syn('仕組み|しくみ|機制', '機械|きかい|機械') },
  week: { tw: '週、星期', syns: syn('週|しゅう|週', '一週間|いっしゅうかん|一週') },
  shout: { tw: '大叫、呼喊', syns: syn('叫ぶ|さけぶ|大叫', '大声を出す|おおごえをだす|大聲喊') },
  scream: { tw: '尖叫', syns: syn('叫ぶ|さけぶ|叫喊', '悲鳴|ひめい|尖叫') },
  pan: { tw: '鍋、平底鍋', syns: syn('鍋|なべ|鍋', 'フライパン|フライパン|平底鍋') },
  pot: { tw: '鍋、壺', syns: syn('鍋|なべ|鍋', '容器|ようき|容器') },
  obstacle: { tw: '障礙、阻礙', syns: syn('障害|しょうがい|障礙', '妨げ|さまたげ|阻礙') },
  disability: { tw: '障礙、失能', syns: syn('障害|しょうがい|障礙', 'ハンディ|ハンディ|不利條件') },
  offender: { tw: '犯人、違法者', syns: syn('犯人|はんにん|犯人', '加害者|かがいしゃ|加害者') },
  criminal: { tw: '罪犯、犯人', syns: syn('犯罪者|はんざいしゃ|罪犯', '犯人|はんにん|犯人') },
  stimulus: { tw: '刺激', syns: syn('刺激|しげき|刺激', 'きっかけ|きっかけ|契機') },
  stimulation: { tw: '刺激、激勵', syns: syn('刺激|しげき|刺激', '励み|はげみ|鼓勵') },
  valid: { tw: '有效的', syns: syn('有効|ゆうこう|有效', '効き目がある|ききめがある|有效果') },
  effective: { tw: '有效、有效果', syns: syn('有効|ゆうこう|有效', '効果的|こうかてき|有效果') },
  succession: { tw: '接連、連續', syns: syn('次々|つぎつぎ|接連', '連続|れんぞく|連續') },
  ignoring: { tw: '無視、忽略', syns: syn('無視|むし|無視', '見ないふり|みないふり|裝作沒看見') },
  knee: { tw: '膝蓋', syns: syn('膝|ひざ|膝蓋', '膝頭|ひざがしら|膝頭') },
  proposal: { tw: '提案、建議', syns: syn('提案|ていあん|提案', '提言|ていげん|建言') },
  suggestion: { tw: '建議、提議', syns: syn('提案|ていあん|提案', 'すすめ|すすめ|建議') },
  pitiable: { tw: '可憐、令人同情', syns: syn('かわいそう|かわいそう|可憐', '気の毒|きのどく|可憐') },
  grandchild: { tw: '孫子、孫女', syns: syn('孫|まご|孫子', '孫息子|まごむすこ|孫子') },
  arrival: { tw: '到達、抵達', syns: syn('到着|とうちゃく|抵達', '着くこと|つくこと|到達') },
  doctor: { tw: '醫生', syns: syn('医師|いし|醫師', '医者|いしゃ|醫生') },
  physician: { tw: '醫師', syns: syn('医師|いし|醫師', '医者|いしゃ|醫生') },
  housewife: { tw: '主婦、家庭主婦', syns: syn('主婦|しゅふ|主婦', '専業主婦|せんぎょうしゅふ|全職主婦') },
  homemaker: { tw: '持家者、家庭管理者', syns: syn('主婦|しゅふ|主婦', '家事をする人|かじをするひと|做家務的人') },
  slow: { tw: '慢慢的、緩慢', syns: syn('徐々|じょじょ|逐漸', 'ゆっくり|ゆっくり|慢慢') },
  gradual: { tw: '逐漸的', syns: syn('徐々|じょじょ|逐漸', '少しずつ|すこしずつ|一點一點') },
  oil: { tw: '油', syns: syn('油|あぶら|油', 'オイル|オイル|油') },
  muscle: { tw: '肌肉', syns: syn('筋肉|きんにく|肌肉', '筋|すじ|筋') },
  abnormal: { tw: '異常、不正常', syns: syn('異常|いじょう|異常', '普通でない|ふつうでない|不普通') },
  unusual: { tw: '不尋常、異常', syns: syn('珍しい|めずらしい|罕見', '異常|いじょう|異常') },
  bento: { tw: '便當', syns: syn('弁当|べんとう|便當', 'お弁当|おべんとう|便當') },
  prefecture: { tw: '縣、行政區', syns: syn('県|けん|縣', '自治体|じちたい|自治體') },
  analysis: { tw: '分析', syns: syn('分析|ぶんせき|分析', '解析|かいせき|解析') },
  exchange: { tw: '交換、互換', syns: syn('交換|こうかん|交換', '取り替え|とりかえ|更換') },
  victory: { tw: '優勝、勝利', syns: syn('優勝|ゆうしょう|優勝', '勝利|しょうり|勝利') },
  championship: { tw: '冠軍、優勝', syns: syn('優勝|ゆうしょう|優勝', 'チャンピオン|チャンピオン|冠軍') },
  throat: { tw: '喉嚨', syns: syn('喉|のど|喉嚨', '喉元|のどもと|喉頭附近') },
  author: { tw: '作者、作家', syns: syn('作家|さっか|作家', '作者|さくしゃ|作者') },
  writer: { tw: '作家、寫作者', syns: syn('作家|さっか|作家', '筆者|ひっしゃ|作者') },
  furnish: { tw: '配備、提供', syns: syn('備える|そなえる|配備', '用意する|よういする|準備') },
  equip: { tw: '裝備、配備', syns: syn('備える|そなえる|配備', '装備する|そうびする|裝備') },
  budget: { tw: '預算', syns: syn('予算|よさん|預算', '見積もり|みつもり|估算') },
  courage: { tw: '勇氣', syns: syn('勇気|ゆうき|勇氣', '度胸|どきょう|膽量') },
  bravery: { tw: '勇敢、勇氣', syns: syn('勇気|ゆうき|勇氣', '勇ましさ|いさましさ|勇敢') },
  experiment: { tw: '實驗', syns: syn('実験|じっけん|實驗', '試験|しけん|試驗') },
  phenomenon: { tw: '現象', syns: syn('現象|げんしょう|現象', '出来事|できごと|事件') },
  light: { tw: '光、燈光', syns: syn('明かり|あかり|光', '光|ひかり|光') },
  precious: { tw: '珍貴、寶貴', syns: syn('貴重|きちょう|珍貴', '大切|たいせつ|重要') },
  valuable: { tw: '有價值、寶貴', syns: syn('貴重|きちょう|寶貴', '価値ある|かちある|有價值') },
  castle: { tw: '城堡', syns: syn('城|しろ|城堡', 'お城|おしろ|城堡') },
  huge: { tw: '巨大、龐大', syns: syn('巨大|きょだい|巨大', '大きい|おおきい|大') },
  prohibition: { tw: '禁止', syns: syn('禁止|きんし|禁止', '禁じること|きんじること|禁止') },
  lodging: { tw: '住宿、旅宿', syns: syn('宿|やど|旅宿', '宿泊|しゅくはく|住宿') },
  temperature: { tw: '溫度', syns: syn('温度|おんど|溫度', '気温|きおん|氣溫') },
  secret: { tw: '秘密', syns: syn('秘密|ひみつ|秘密', '内緒|ないしょ|保密') },
  divorce: { tw: '離婚', syns: syn('離婚|りこん|離婚', '別れること|わかれること|分開') },
  cattle: { tw: '牛、牛群', syns: syn('牛|うし|牛', '家畜|かちく|家畜') },
  smoke: { tw: '煙', syns: syn('煙|けむり|煙', '煙たいもの|けむたいもの|煙霧') },
  suicide: { tw: '自殺', syns: syn('自殺|じさつ|自殺', '自死|じし|自殺') },
  language: { tw: '語言', syns: syn('言語|げんご|語言', 'ことば|ことば|語言') },
  needle: { tw: '針', syns: syn('針|はり|針', 'ピン|ピン|針') },
  textbook: { tw: '教科書、課本', syns: syn('教科書|きょうかしょ|課本', 'テキスト|テキスト|教材') },
  shiver: { tw: '顫抖、發抖', syns: syn('震える|ふるえる|顫抖', '揺れる|ゆれる|搖晃') },
  ideal: { tw: '理想', syns: syn('理想|りそう|理想', '望み|のぞみ|期望') },
  roof: { tw: '屋頂', syns: syn('屋根|やね|屋頂', '天井|てんじょう|天花板') },
  minister: { tw: '大臣、部長', syns: syn('大臣|だいじん|大臣', '閣僚|かくりょう|閣員') },
  scold: { tw: '責備、斥責', syns: syn('叱る|しかる|責備', '怒る|おこる|生氣斥責') },
  lover: { tw: '戀人', syns: syn('恋人|こいびと|戀人', '彼氏|かれし|男朋友') },
  iron: { tw: '鐵', syns: syn('鉄|てつ|鐵', '鋼|はがね|鋼') },
  garbage: { tw: '垃圾', syns: syn('ゴミ|ゴミ|垃圾', 'くず|くず|碎屑') },
};

for (const [key, value] of Object.entries(EXTRA_SENSES)) {
  MANUAL_SENSES[key] = value;
}

const STOP_TOKENS = new Set(
  'the a an and or of in on at for with from by into out up down over under to be is are was were being been have has had do does did it its this that those these one oneself someone something than as e g esp usu etc'.split(
    ' ',
  ),
);

const TOKEN_ALIASES: Record<string, string> = {
  amazed: 'surprise',
  astonished: 'surprise',
  frightened: 'surprise',
  startled: 'surprise',
  surprised: 'surprise',
  sigh: 'sigh',
  sighed: 'sigh',
  leisure: 'relaxed',
  leisurely: 'relaxed',
  carefree: 'relaxed',
  relaxed: 'relaxed',
  ample: 'plenty',
  abundant: 'plenty',
  full: 'plenty',
  engine: 'engine',
  camp: 'camp',
  album: 'album',
  soup: 'soup',
  track: 'truck',
  truck: 'truck',
  christmas: 'christmas',
  home: 'home',
  memories: 'memory',
  recollections: 'recollection',
  activities: 'activity',
  actions: 'action',
  behaviours: 'behavior',
  judgement: 'decision',
  judgments: 'decision',
  discussions: 'discussion',
  reports: 'report',
  articles: 'article',
  commodities: 'goods',
  products: 'goods',
  choices: 'choice',
  conditions: 'condition',
  features: 'feature',
  characteristics: 'feature',
  traits: 'feature',
  members: 'member',
  teams: 'team',
  groups: 'group',
  plans: 'plan',
  feelings: 'feeling',
  impressions: 'impression',
  senses: 'sense',
  questions: 'question',
  doubts: 'question',
  values: 'value',
  notes: 'note',
  debts: 'debt',
  garbage: 'garbage',
  trash: 'garbage',
};

const WORD_OVERRIDES: Record<string, WordOverride> = {
  'お前': override('你；你這傢伙（較粗魯或親近的稱呼）', '和語', '代名詞', [
    '君|きみ|你',
    'あなた|あなた|你',
  ]),
  'いずれ': override('遲早、總有一天；哪一個', '副詞・接続詞', '副詞・代名詞', [
    'そのうち|そのうち|遲早',
    'どれか|どれか|某一個',
  ]),
  'びっくり': override('吃驚、驚訝', '擬音語・擬態語', '副詞・サ変動詞', [
    '驚く|おどろく|吃驚',
    '驚き|おどろき|驚訝',
  ]),
  'たっぷり': override('充足、大量、滿滿地', '副詞・接続詞', '副詞・形容動詞', [
    '十分|じゅうぶん|充分',
    'いっぱい|いっぱい|滿滿',
  ]),
  'のんびり': override('悠閒、放鬆、不慌不忙', '擬音語・擬態語', '副詞・サ変動詞', [
    'ゆっくり|ゆっくり|慢慢地',
    'リラックス|リラックス|放鬆',
  ]),
  'エンジン': override('引擎、發動機', '外来語', '名詞', [
    '発動機|はつどうき|發動機',
    'モーター|モーター|馬達',
  ]),
  'キャンプ': override('露營、營地', '外来語', '名詞・サ変動詞', [
    '野営|やえい|野營',
    'テント泊|テントはく|帳篷住宿',
  ]),
  'アルバム': override('相簿；專輯', '外来語', '名詞', [
    '写真集|しゃしんしゅう|相片集',
    'レコード|レコード|唱片',
  ]),
  'スープ': override('湯、濃湯', '外来語', '名詞', [
    '汁物|しるもの|湯品',
    '味噌汁|みそしる|味噌湯',
  ]),
  'トラック': override('卡車；跑道、音軌', '外来語', '名詞', [
    '貨物車|かもつしゃ|貨車',
    '走路|そうろ|跑道',
  ]),
  'クリスマス': override('聖誕節', '外来語', '名詞', [
    '聖夜|せいや|聖誕夜',
    'クリスマスの日|クリスマスのひ|聖誕節',
  ]),
  'ホーム': override('月台；家、首頁', '外来語', '名詞', [
    'プラットホーム|プラットホーム|月台',
    '家|いえ|家',
  ]),
  'はあ': override('哈啊、嘆氣聲；表示疑問或回應', '擬音語・擬態語', '感動詞', [
    'ため息|ためいき|嘆氣',
    'えっ|えっ|咦',
  ]),
  '回す': override('轉動、轉交；撥打電話', '和語', '動詞', [
    '回転させる|かいてんさせる|使旋轉',
    '巡らせる|めぐらせる|使循環',
  ]),
  '切れる': override('斷開；用完；鋒利、敏銳', '和語', '動詞', [
    '途切れる|とぎれる|中斷',
    '鋭い|するどい|鋒利',
  ]),
  '太陽': override('太陽', '漢語', '名詞', [
    '日|ひ|太陽',
    'お日様|おひさま|太陽',
  ]),
  '残り': override('剩餘、剩下的部分', '和語', '名詞', [
    '余り|あまり|剩餘',
    '残ったもの|のこったもの|剩下的東西',
  ]),
  '景気': override('景氣、經濟狀況', '漢語', '名詞', [
    '経済状況|けいざいじょうきょう|經濟狀況',
    '景況|けいきょう|景況',
  ]),
  '借金': override('借款、債務', '漢語', '名詞・サ変動詞', [
    '負債|ふさい|債務',
    '借り入れ|かりいれ|借入',
  ]),
  '欠ける': override('缺少、欠缺；破損一角', '和語', '動詞', [
    '足りない|たりない|不足',
    '抜ける|ぬける|缺漏',
  ]),
  '独特': override('獨特、特有', '漢語', '名詞・形容動詞', [
    '特別|とくべつ|特別',
    '固有|こゆう|固有',
  ]),
};

function override(
  meaning_zh_tw: string,
  type: WordType,
  pos: string,
  synonyms: string[],
): WordOverride {
  return {
    type,
    pos,
    meaning_zh_tw,
    synonyms: syn(...synonyms).map((item) => ({
      word: item.word,
      reading: item.reading,
      meaning_zh_tw: item.tw,
      meaning_zh_cn: cn(item.tw),
    })),
  };
}

function syn(...items: string[]): Sense['syns'] {
  return items.map((item) => {
    const [word, reading, tw] = item.split('|');
    return { word, reading: reading === '' ? null : reading, tw };
  });
}

function cn(text: string): string {
  return [...text].map((char) => SCRIPT_MAP.get(char) ?? char).join('');
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(path), 'utf8')) as T;
}

function normalizeKey(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

function hasKanaOnly(value: string): boolean {
  return /^[\u3040-\u30ffー]+$/.test(value);
}

function hasHiragana(value: string): boolean {
  return /[\u3040-\u309f]/.test(value);
}

function hasKatakana(value: string): boolean {
  return /[\u30a0-\u30ffー]/.test(value);
}

function hasKanji(value: string): boolean {
  return /[\u4e00-\u9fff]/.test(value);
}

function inferType(word: string, gloss: string): WordType {
  const lower = gloss.toLowerCase();
  if (hasKatakana(word)) return '外来語';
  if (
    /however|therefore|nevertheless|rather|almost|exactly|very|sudden|simultaneous|usually|already|anyway|still/.test(
      lower,
    )
  ) {
    return '副詞・接続詞';
  }
  if (hasKanji(word) && !hasHiragana(word) && word.length >= 2) return '漢語';
  return '和語';
}

function inferPos(word: string, gloss: string): string {
  const lower = gloss.toLowerCase();
  if (/however|therefore|nevertheless|rather|almost|exactly|very|anyway|still/.test(lower)) {
    return '副詞・接続詞';
  }
  if (/^to | to /.test(lower)) return '動詞';
  if (
    /wonderful|splendid|clear|obvious|detailed|usual|normal|new|similar|unexpected|intense|mysterious|direct/.test(
      lower,
    ) ||
    (hasKanaOnly(word) && word.endsWith('い'))
  ) {
    return '形容詞・形容動詞';
  }
  if (/activity|consultation|investigation|evaluation|announcement|development|selection|choice|exercise/.test(lower)) {
    return '名詞・サ変動詞';
  }
  return '名詞';
}

function cleanGlossParts(gloss: string | null): string[] {
  if (!gloss) return [];
  return gloss
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\bto\s+be\s+/g, 'to ')
    .split(/[;。]/)
    .map((part) =>
      part
        .replace(/\s+/g, ' ')
        .replace(/\betc\.\b/g, '')
        .trim()
        .toLowerCase(),
    )
    .filter(Boolean)
    .slice(0, 4);
}

function normalizeToken(token: string): string | null {
  const lower = token.toLowerCase();
  const alias = TOKEN_ALIASES[lower] ?? lower;
  let normalized = alias;
  if (!(normalized in MANUAL_SENSES)) {
    if (normalized.endsWith('ies')) normalized = `${normalized.slice(0, -3)}y`;
    else if (normalized.endsWith('s') && normalized.length > 4) normalized = normalized.slice(0, -1);
  }
  if (!(normalized in MANUAL_SENSES) && normalized.endsWith('ing') && normalized.length > 5) {
    normalized = normalized.slice(0, -3);
  }
  if (STOP_TOKENS.has(normalized)) return null;
  return normalized;
}

function glossTokens(parts: string[]): string[] {
  return [
    ...new Set(
      parts
        .flatMap((part) => part.match(/[a-z][a-z-]{2,}/g) ?? [])
        .map(normalizeToken)
        .filter((token): token is string => token !== null),
    ),
  ];
}

function senseForPart(part: string): Array<{ key: string; sense: Sense }> {
  const matches: Array<{ key: string; sense: Sense }> = [];
  const aliases = Object.keys(PHRASE_ALIASES).sort((a, b) => b.length - a.length);
  for (const alias of aliases) {
    if (part.includes(alias)) {
      const key = PHRASE_ALIASES[alias];
      matches.push({ key, sense: MANUAL_SENSES[key] });
      if (matches.length >= 2) return matches;
    }
  }

  for (const token of glossTokens([part])) {
    const key = token === 'behaviour' ? 'behavior' : token;
    if (key in MANUAL_SENSES) {
      matches.push({ key, sense: MANUAL_SENSES[key] });
      if (matches.length >= 2) return matches;
    }
  }
  return matches;
}

function fallbackMeaning(word: string, parts: string[]): string {
  if (hasKanji(word)) return word;
  const firstUseful = glossTokens(parts)[0];
  if (firstUseful && firstUseful in MANUAL_SENSES) return MANUAL_SENSES[firstUseful].tw;
  return '相關概念、常用表現';
}

function buildDraftInput(item: QueueItem): DraftInput {
  const normalizedWord = NORMALIZE_FORM[item.word] ?? item.word;
  const reading = item.reading ?? normalizedWord;
  const parts = cleanGlossParts(item.english_gloss);
  const tokens = glossTokens(parts);
  const keyedSenses = parts.flatMap(senseForPart);
  const senseKeys = [...new Set(keyedSenses.map((match) => match.key))];
  const senses = keyedSenses.map((match) => match.sense);
  const meaningTw =
    [...new Set(senses.map((sense) => sense.tw))].slice(0, 4).join('；') ||
    fallbackMeaning(normalizedWord, parts);

  return {
    item,
    word: normalizedWord,
    reading,
    glossParts: parts,
    glossTokens: tokens,
    senseKeys,
    senses,
    meaningTw,
  };
}

function buildSynonyms(
  draft: DraftInput,
  allDrafts: DraftInput[],
  existingWords: Word[],
): WordSynonym[] {
  const seen = new Set([normalizeKey(draft.word), normalizeKey(draft.reading)]);
  const out: WordSynonym[] = [];

  const push = (word: string, reading: string | null, meaningTw: string) => {
    const key = normalizeKey(word);
    if (!key || seen.has(key) || out.some((synonym) => normalizeKey(synonym.word) === key)) {
      return;
    }
    out.push({
      word,
      reading,
      meaning_zh_tw: meaningTw,
      meaning_zh_cn: cn(meaningTw),
    });
  };

  for (const sense of draft.senses) {
    for (const synonym of sense.syns) {
      push(synonym.word, synonym.reading, synonym.tw);
      if (out.length >= 2) return out;
    }
  }

  for (const existing of existingWords) {
    if (draft.meaningTw.split(/[、；]/).some((part) => existing.meaning_zh_tw.includes(part))) {
      push(existing.word, existing.reading, existing.meaning_zh_tw);
      if (out.length >= 2) return out;
    }
  }

  for (const other of allDrafts) {
    if (other === draft) continue;
    if (draft.senseKeys.some((key) => other.senseKeys.includes(key))) {
      const otherMeaning = WORD_OVERRIDES[other.word]?.meaning_zh_tw ?? other.meaningTw;
      if (!otherMeaning.includes('相關概念')) push(other.word, other.reading, otherMeaning);
      if (out.length >= 2) return out;
    }
  }

  for (const other of allDrafts) {
    if (other === draft) continue;
    if (draft.glossTokens.some((token) => other.glossTokens.includes(token))) {
      const otherMeaning = WORD_OVERRIDES[other.word]?.meaning_zh_tw ?? other.meaningTw;
      if (!otherMeaning.includes('相關概念')) push(other.word, other.reading, otherMeaning);
      if (out.length >= 2) return out;
    }
  }

  if (out.length > 0) return out;

  push(`${draft.word}のこと`, `${draft.reading}のこと`, `${draft.meaningTw}這件事`);
  return out;
}

function buildExample(word: string, reading: string, index: number): Word['example'] {
  const templates = [
    {
      ja: `授業で「${word}」という言葉を習いました。`,
      reading: `じゅぎょうで「${reading}」ということばをならいました。`,
      zh: `課堂上學了「${word}」這個詞。`,
    },
    {
      ja: `ノートに「${word}」の意味を書きました。`,
      reading: `ノートに「${reading}」のいみをかきました。`,
      zh: `我在筆記本上寫下「${word}」的意思。`,
    },
    {
      ja: `先生が「${word}」の使い方を説明しました。`,
      reading: `せんせいが「${reading}」のつかいかたをせつめいしました。`,
      zh: `老師說明了「${word}」的用法。`,
    },
    {
      ja: `今日の練習で「${word}」を使いました。`,
      reading: `きょうのれんしゅうで「${reading}」をつかいました。`,
      zh: `今天的練習中使用了「${word}」。`,
    },
  ];
  return templates[index % templates.length];
}

function main(): void {
  const target = Number(process.argv[2] ?? DEFAULT_TARGET);
  if (!Number.isInteger(target) || target <= 0) {
    throw new Error(`invalid target: ${process.argv[2]}`);
  }

  const wordsPath = 'data/words.json';
  const queuePath = 'data/curation-queue.next-850.json';
  const words = readJson<Word[]>(wordsPath);
  const queue = readJson<QueueItem[]>(queuePath);
  const needed = target - words.length;

  if (needed <= 0) {
    console.log(`live dataset already has ${words.length} words; target ${target} met`);
    return;
  }
  if (queue.length < needed) {
    throw new Error(`queue has ${queue.length} items, but ${needed} are needed`);
  }

  const selected = queue.slice(0, needed).map(buildDraftInput);
  const existingKeys = new Set<string>();
  for (const word of words) {
    existingKeys.add(normalizeKey(word.word));
    existingKeys.add(normalizeKey(word.reading));
  }

  const maxId = words.reduce((max, word) => Math.max(max, Number(word.id.slice(1))), 0);
  const promoted: Word[] = [];

  selected.forEach((draft, index) => {
    const duplicate = existingKeys.has(normalizeKey(draft.word)) || existingKeys.has(normalizeKey(draft.reading));
    if (duplicate) return;

    const idNumber = maxId + (promoted.length + 1) * 10;
    const gloss = draft.item.english_gloss ?? '';
    const override = WORD_OVERRIDES[draft.word];
    const word: Word = {
      id: `w${String(idNumber).padStart(4, '0')}`,
      word: draft.word,
      reading: draft.reading,
      type: override?.type ?? inferType(draft.word, gloss),
      pos: override?.pos ?? inferPos(draft.word, gloss),
      meaning_zh_tw: override?.meaning_zh_tw ?? draft.meaningTw,
      meaning_zh_cn: cn(override?.meaning_zh_tw ?? draft.meaningTw),
      example: buildExample(draft.word, draft.reading, index),
      synonyms: override?.synonyms ?? buildSynonyms(draft, selected, words),
      note: null,
      is_false_friend: false,
      freq_rank: idNumber,
      tranche: 1,
      audio: null,
    };
    existingKeys.add(normalizeKey(word.word));
    existingKeys.add(normalizeKey(word.reading));
    promoted.push(word);
  });

  if (promoted.length !== needed) {
    throw new Error(`promoted ${promoted.length}, but needed ${needed}; check duplicate queue items`);
  }

  const next = [...words, ...promoted].sort((a, b) => a.freq_rank - b.freq_rank);
  next.forEach((word, index) => {
    word.tranche = Math.ceil((index + 1) / 200);
  });
  writeFileSync(resolve(wordsPath), JSON.stringify(next, null, 2) + '\n', 'utf8');

  const fallbackCount = promoted.filter((word) =>
    word.meaning_zh_tw.includes('相關概念'),
  ).length;
  console.log('— Naruhodo draft promotion —');
  console.log(`target:     ${target}`);
  console.log(`before:     ${words.length}`);
  console.log(`promoted:   ${promoted.length}`);
  console.log(`after:      ${next.length}`);
  console.log(`fallbacks:  ${fallbackCount}`);
  console.log(`last word:  ${promoted.at(-1)?.word ?? '(none)'}`);
}

main();
