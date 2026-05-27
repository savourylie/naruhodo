import type { Metadata } from 'next';
import { Inter, Noto_Serif_JP } from 'next/font/google';
import './globals.css';
import TopNav from '@/components/nav/TopNav';
import { ProgressProvider } from '@/lib/context/ProgressContext';
import { SettingsProvider } from '@/lib/context/SettingsContext';

// UI / Latin text. Inter is a variable font (no `weight` needed); its latin
// subset is preloadable.
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

// Japanese serif. Noto Serif JP has no preloadable Japanese subset in next/font's
// metadata, so `preload` MUST be false — otherwise the build throws "Preload is
// enabled but no subsets were specified". Omit `subsets` entirely (passing
// ['japanese'] errors with "Unknown subset") and pin the two weights the design
// tokens use: 400 (japanese-reading / ruby-text) and 600 (card-kanji).
const notoSerifJP = Noto_Serif_JP({
  weight: ['400', '600'],
  display: 'swap',
  preload: false,
  variable: '--font-noto-serif-jp',
});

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
    <html lang="ja" className={`${inter.variable} ${notoSerifJP.variable}`}>
      <body>
        <SettingsProvider>
          <ProgressProvider>
            <TopNav />
            {children}
          </ProgressProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
