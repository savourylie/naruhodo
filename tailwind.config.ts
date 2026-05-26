import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Palette mapped to CSS variables (defined in app/globals.css :root) so a
      // future dark/theme layer can swap values. NOTE: because these are plain
      // `var(...)` strings, Tailwind's slash opacity modifier (e.g. `bg-wago-blue/10`)
      // does NOT work — switch to rgb-channel triplets if tints are needed later.
      colors: {
        paper: 'var(--color-paper)',
        'on-surface': 'var(--color-on-surface)',
        'on-surface-variant': 'var(--color-on-surface-variant)',
        'surface-muted': 'var(--color-surface-muted)',
        'outline-variant': 'var(--color-outline-variant)',
        'warning-red': 'var(--color-warning-red)',
        'wago-blue': 'var(--color-wago-blue)',
        'kango-green': 'var(--color-kango-green)',
        'gairaigo-orange': 'var(--color-gairaigo-orange)',
        'onomatopoeia-purple': 'var(--color-onomatopoeia-purple)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['var(--font-noto-serif-jp)', 'ui-serif', 'Georgia', 'serif'],
      },
      // Only the Inter fixed scales live here (size/line-height/weight fit a tuple,
      // family inherited from body). The card-kanji / label-caps / japanese-reading
      // / ruby-text scales need font-family, uppercase, or a responsive size — none
      // expressible in a fontSize tuple — so they are `@layer components` classes in
      // globals.css. Do NOT also list them here (name collision with those classes).
      fontSize: {
        'headline-lg': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
      },
      spacing: {
        'container-max': '1024px',
        'margin-page': '2rem',
        'gutter-grid': '1.5rem',
        'card-padding': '3rem',
        'card-padding-mobile': '1.5rem',
        'stack-sm': '0.5rem',
        'stack-md': '1rem',
        'stack-lg': '2rem',
      },
      borderRadius: {
        sm: '0.125rem',
        DEFAULT: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
        full: '9999px',
      },
      // maxWidth does not inherit from `spacing`, so expose container-max here too
      // for `max-w-container-max` on the reading column.
      maxWidth: {
        'container-max': '1024px',
      },
    },
  },
  plugins: [],
};

export default config;
