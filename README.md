# Naruhodo（なるほど）

> 給華語使用者的日語詞彙速查與翻卡練習工具——850 個精選高頻單字，標好讀音、繁簡釋義、例句、近義詞，還會提醒你哪些是「看得懂卻會踩雷」的假朋友。

Naruhodo 是一個用 [Next.js](https://nextjs.org/) 打造的純前端網站。所有單字資料都打包進靜態檔案，不需要後端、不需要登入、也不需要任何 API 金鑰——`npm install` 完就能跑。

## 這是什麼

很多中文母語者學日語會卡在幾個地方：漢字看得懂意思、卻不會唸；有些漢字詞是「假朋友」，長得跟中文一樣意思卻天差地遠（例如「勉強」「大丈夫」「手紙」）；還有中文裡根本沒有的擬聲擬態語。Naruhodo 就是針對這幾個痛點設計的速查與複習工具，主要鎖定 JLPT N3–N2 程度的學習者。

收錄字數刻意控制在 **850 個**——呼應 Ogden 在 1930 年提出的 Basic English（基礎英語 850 字）理念：範圍有限、學得完、學得會，而不是無止盡地堆字數。它定位是教科書之外的輔助工具，不是替代品。

主要功能：

- **詞彙庫瀏覽（Library）**——卡片式單字列表，每張卡顯示漢字／假名、讀音、繁簡中文釋義、例句與近義詞。
- **翻卡練習（Practice）**——全螢幕專注模式，正面顯示單字、翻面顯示讀音與釋義，支援鍵盤操作（空白鍵翻卡、左右鍵切換、Esc 離開）。
- **多鍵搜尋**——可用漢字（結構）、讀音（けっこう）或中文意思查詞。
- **假朋友警示**——容易誤解的漢字詞會標上紅色 ⚠️ 警告與說明。
- **分批進度（Tranche）**——單字依頻率分成數個批次（Foundations、Daily Life…），一次專心攻克一批。
- **繁／簡切換、振假名（furigana）開關、明暗主題**——介面右上角即可切換。

## 畫面預覽

詞彙庫（亮色主題）：

![詞彙庫——亮色主題](docs/images/library-light.png)

詞彙庫（暗色主題）：

![詞彙庫——暗色主題](docs/images/library-dark.png)

翻卡練習（翻面後顯示讀音、釋義、例句與近義詞）：

![翻卡練習模式](docs/images/practice.png)

## 快速開始

**先決條件**：Node.js 20 以上（見 `package.json` 的 `engines` 設定）。本專案使用 npm 作為套件管理工具（隨附 `package-lock.json`）。

```bash
# 1. 複製專案
git clone <這個 repo 的網址>
cd naruhodo

# 2. 安裝相依套件
npm install

# 3. 啟動開發伺服器
npm run dev
```

接著用瀏覽器開啟 [http://localhost:3000](http://localhost:3000) 即可。

## 開發指令

| 指令 | 作用 |
| --- | --- |
| `npm run dev` | 啟動開發伺服器（`http://localhost:3000`）。 |
| `npm run build` | 產生靜態網站（因為設定了 `output: 'export'`，會輸出到 `out/`）。 |
| `npm run typecheck` | 用 `tsc --noEmit` 做 TypeScript 型別檢查。 |
| `npm run validate:schema` | 驗證資料 schema 定義。 |
| `npm run validate:data` | 驗證 `data/words.json` 是否符合 schema 與驗收條件。 |
| `npm run build-curation-queue` | 從候選來源建立策展佇列（見下方「詞彙資料與擴充流程」）。 |
| `npm run promote:queue-drafts -- 850` | 將佇列項目批次轉成 schema 完整的草稿條目。 |
| `npm run import-words` | 匯入單字資料。 |
| `npm run import-wiktionary-basic` / `import-wiktionary-jlpt` / `import-wiktionary-frequency` | 從 Wiktionary 原始 wikitext 解析出候選單字。 |

> 本專案沒有設定 lint 指令；提交前請用 `npm run typecheck` 與 `npm run build` 驗證。

## 詞彙資料與擴充流程

線上資料是單一檔案 **`data/words.json`**（850 筆）。每一筆對應一個 `Word` 物件，型別定義在 `lib/types.ts`，主要欄位：

| 欄位 | 說明 |
| --- | --- |
| `word` / `reading` | 卡片正面（漢字或假名）與其假名讀音。 |
| `type` | 分類：`和語`、`漢語`、`外来語`、`擬音語・擬態語`、`副詞・接続詞`、`混種語`。 |
| `pos` | 詞性（自由文字，例如「副詞・形容動詞」）。 |
| `meaning_zh_tw` / `meaning_zh_cn` | 繁體／簡體中文釋義（不在執行時自動轉換，兩者各自維護）。 |
| `is_false_friend` / `note` | 是否為假朋友，以及 ⚠️ 警告說明。 |
| `example` | 例句三件組：日文 `ja`、假名讀音 `reading`、中文 `zh`。 |
| `synonyms` | 近義詞陣列，各自附繁簡短釋義。 |
| `freq_rank` / `tranche` | 頻率排名與所屬批次（用於排序與分批進度）。 |

擴充流程（詳見 [`docs/content-expansion.md`](docs/content-expansion.md)）：候選單字來自 Wiktionary 的 JLPT、基礎 1000 字與 2022 頻率表，存成 `data/word-candidates.wiktionary-*.json`。流程大致是：

```bash
npm run build-curation-queue        # 1. 去重 + 依來源優先序建立策展佇列
npm run promote:queue-drafts -- 850 # 2. 將佇列批次轉為草稿條目
npm run validate:data               # 3. 驗證資料
npm run typecheck                   # 4. 型別檢查
npm run build                       # 5. 重新產生靜態網站
```

> Wiktionary 內容採 **CC BY-SA** 授權。發佈任何衍生內容時請保留出處標註，並把匯入的資料當作「待人工審訂的候選」，而非最終定稿。把佇列項目搬進 `data/words.json` 前，請依 `docs/content-expansion.md` 的「Promotion Rules」逐項確認（分類、詞性、繁簡釋義、例句三件組、至少一個近義詞、假朋友狀態與說明）。

## 專案結構

```
app/         Next.js App Router 路由（/ 詞彙庫、/practice 練習）
components/   React 元件（cards / library / nav / practice / common）
lib/          核心邏輯：types、data、search、tts、progress、context 等
data/         詞彙 JSON（words.json 為線上資料、候選與佇列檔）
scripts/      資料匯入與驗證腳本（用 sucrase-node 直接跑 TypeScript）
docs/         PRD、內容擴充流程、設計系統與截圖
```

技術棧：Next.js 16（App Router）、React 19、TypeScript、Tailwind CSS、Zod（schema 驗證）。

## 部署

`next.config.mjs` 設定了 `output: 'export'`，所以 `npm run build` 會輸出一份自包含的靜態網站到 `out/`（HTML、`_next` 資源、字型，以及內嵌的 `words.json`）。這份 `out/` 可以丟到任何靜態主機或 CDN（GitHub Pages、Vercel、Netlify…），不需要任何後端。

設定中註明的部署目標是根網域 `naruhodo.munch.love`（因此不需要 `basePath`／`assetPrefix`；若要部署到子路徑，依 `next.config.mjs` 內的註解設定 `basePath` 即可）。

> TODO：repo 內目前沒有 CI／自動化部署設定（無 `.github/workflows`、`vercel.json`、`netlify.toml`）。若有固定的部署流程，請補上說明。

## 授權

TODO：repo 內目前沒有 LICENSE 檔，請補上程式碼授權條款。

詞彙候選資料來自 [Wiktionary](https://www.wiktionary.org/)，採 **CC BY-SA** 授權，發佈衍生內容時請保留出處標註。
