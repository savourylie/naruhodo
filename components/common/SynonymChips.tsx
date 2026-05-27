import { synonymMeaningFor, type Script } from '@/lib/meaning';
import type { WordSynonym } from '@/lib/types';

interface SynonymChipsProps {
  synonyms: WordSynonym[];
  script?: Script;
  className?: string;
  compact?: boolean;
}

export default function SynonymChips({
  synonyms,
  script = 'tw',
  className = '',
  compact = false,
}: SynonymChipsProps) {
  if (synonyms.length === 0) return null;

  return (
    <div className={className}>
      <p className="text-label-caps text-on-surface-variant">
        近義 <span className="font-normal normal-case">Synonyms</span>
      </p>
      <div className="mt-stack-sm flex flex-wrap gap-stack-sm">
        {synonyms.map((synonym) => {
          const meaning = synonymMeaningFor(synonym, script);
          return (
            <span
              key={`${synonym.word}-${synonym.reading ?? ''}`}
              title={meaning}
              className={
                'inline-flex max-w-full items-center gap-1 rounded-full border border-surface-muted ' +
                'bg-[color-mix(in_srgb,var(--color-on-surface)_3%,transparent)] text-on-surface ' +
                (compact
                  ? 'px-2 py-1 text-xs'
                  : 'px-stack-sm py-1 text-body-md')
              }
            >
              <span className="truncate font-serif">{synonym.word}</span>
              {meaning && (
                <span className="truncate text-on-surface-variant">· {meaning}</span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
