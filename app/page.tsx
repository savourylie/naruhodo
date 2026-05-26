export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-container-max flex-col items-center justify-center gap-stack-lg px-margin-page py-margin-page text-center">
      {/* Metadata layer — label-caps (uppercase, tracked) */}
      <p className="text-label-caps text-on-surface-variant">
        Frequency Rank 0001 · 名詞
      </p>

      {/* Hero kanji — card-kanji (Noto Serif JP), charcoal, never pure black */}
      <h1 className="text-card-kanji text-on-surface">勉強</h1>

      {/* Japanese reading — japanese-reading (serif) */}
      <p className="text-japanese-reading text-on-surface-variant">べんきょう</p>

      {/* UI / Chinese-meaning copy — body-lg (Inter) */}
      <p className="max-w-prose text-body-lg text-on-surface-variant">
        High-frequency Japanese vocabulary practice for Chinese-speaking learners.
      </p>

      {/* Category accent colors */}
      <ul className="flex flex-wrap items-center justify-center gap-stack-md">
        <li className="text-label-caps text-wago-blue">和語 Wago</li>
        <li className="text-label-caps text-kango-green">漢語 Kango</li>
        <li className="text-label-caps text-gairaigo-orange">外来語 Gairaigo</li>
        <li className="text-label-caps text-onomatopoeia-purple">擬音語 Onomatope</li>
      </ul>

      {/* Flat elevation — border over shadow (surface-muted) */}
      <div className="rounded-lg border border-surface-muted px-card-padding py-stack-lg">
        <span className="text-label-caps text-on-surface-variant">Sample Card</span>
      </div>
    </main>
  );
}
