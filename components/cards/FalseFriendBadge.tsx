interface FalseFriendBadgeProps {
  /**
   * Show the text label beside the icon. Default `false` → a compact icon-only
   * marker for the library grid (TICKET-008). `true` → icon + label for the
   * practice flip card (TICKET-013).
   */
  showLabel?: boolean;
  /** Label language when shown: 'en' → "FALSE FRIEND" (default), 'ja' →「注意」. */
  lang?: 'en' | 'ja';
  /** Extra classes for the parent card to position the badge (e.g. top-right). */
  className?: string;
}

/**
 * `warning-red` is the ONLY colour this component may use (design philosophy:
 * warning-red is reserved strictly for false friends).
 */
const WARNING_RED = 'var(--color-warning-red)';

/**
 * Filled triangle-with-exclamation (Heroicons v2 `exclamation-triangle`, MIT).
 * `fill="currentColor"` so it inherits warning-red from the parent — no hex.
 * `decorative` hides it from AT when an adjacent text label conveys the meaning;
 * otherwise it carries the accessible name itself.
 */
function WarningIcon({ decorative }: { decorative: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'False friend warning'}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"
      />
    </svg>
  );
}

/**
 * Warning-red marker flagging a false-friend word (TICKET-007).
 *
 * Always renders the marker — the parent card decides whether to mount it
 * (`{word.is_false_friend && <FalseFriendBadge … />}`) and where to place it.
 * The tinted pill uses `color-mix` for the same reason as CategoryChip (the
 * var()-based tokens don't support Tailwind slash-opacity).
 */
export default function FalseFriendBadge({
  showLabel = false,
  lang = 'en',
  className = '',
}: FalseFriendBadgeProps) {
  if (!showLabel) {
    return (
      <span className={`inline-flex ${className}`} style={{ color: WARNING_RED }}>
        <WarningIcon decorative={false} />
      </span>
    );
  }

  const label = lang === 'ja' ? '注意' : 'FALSE FRIEND';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-label-caps ${className}`}
      style={{
        color: WARNING_RED,
        backgroundColor: `color-mix(in srgb, ${WARNING_RED} 12%, transparent)`,
      }}
    >
      <WarningIcon decorative />
      {label}
    </span>
  );
}
