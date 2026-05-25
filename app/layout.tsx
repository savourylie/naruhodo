import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Naruhodo（なるほど）',
  description:
    'High-frequency Japanese word lookup and practice for Chinese-speaking learners.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
