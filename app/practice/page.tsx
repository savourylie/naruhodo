'use client';

import { useState } from 'react';

import FlipCard from '@/components/cards/FlipCard';
import { getWords } from '@/lib/data';

/**
 * Practice page — a temporary manual-test harness for the FlipCard (TICKET-013).
 * It renders a single seed false friend so the back exercises every element: the
 * category chip, the 注意 badge, the divider, the script-aware meaning, the example
 * with its emphasised target word, the audio slot, and the warning-red note callout.
 * TICKET-014 replaces this with the real deck orchestration.
 */
export default function PracticePage() {
  // w0095 = 大丈夫 / だいじょうぶ — a false friend (no getWordById helper exists, so
  // select from getWords()). `.find` is `Word | undefined`, hence the guard below.
  const word = getWords().find((w) => w.id === 'w0095');
  const [flipped, setFlipped] = useState(false);

  return (
    <main className="mx-auto flex max-w-container-max flex-col gap-stack-lg px-stack-md py-margin-page md:px-margin-page">
      <h1 className="text-headline-lg text-on-surface">Practice</h1>

      {word ? (
        <div className="mx-auto w-full max-w-md">
          <FlipCard
            word={word}
            flipped={flipped}
            onFlip={() => setFlipped((prev) => !prev)}
            script="tw"
          />
        </div>
      ) : (
        <p className="text-body-lg text-on-surface-variant">Seed word not found.</p>
      )}
    </main>
  );
}
