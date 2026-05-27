import type { Metadata } from 'next';
import Link from 'next/link';

/**
 * 404 page (TICKET-026). App Router renders this inside the root layout, so it
 * already sits within the app shell (TopNav + paper background). Kept calm and
 * typography-first per DESIGN.md § Brand & Style — a quiet eyebrow, a headline,
 * one warm line, and a single clear way back to the Library (the app's home).
 *
 * Server component (no interactivity): just a Link. Emitted to `out/404.html`
 * under `output: 'export'`, which most static hosts serve for unknown paths.
 */
export const metadata: Metadata = {
  title: '404 — Naruhodo（なるほど）',
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60svh] max-w-container-max flex-col items-center justify-center px-stack-md py-stack-lg text-center md:px-margin-page">
      <p className="text-label-caps text-on-surface-variant">404</p>
      <h1 className="mt-stack-md text-headline-lg text-on-surface">この道はありません</h1>
      <p className="mt-stack-md max-w-md text-body-md text-on-surface-variant">
        這個頁面不存在。回到詞庫，繼續攻克高頻詞吧。
      </p>
      <Link
        href="/"
        className="focus-ring mt-stack-lg rounded border border-on-surface bg-on-surface px-stack-lg py-stack-md text-body-md text-paper transition-opacity motion-reduce:transition-none hover:opacity-90"
      >
        ← 回到詞庫
      </Link>
    </main>
  );
}
