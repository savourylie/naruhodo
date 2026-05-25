---
name: Naruhodo Design System
colors:
  surface: '#fff8f5'
  surface-dim: '#e2d8d2'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fcf2eb'
  surface-container: '#f6ece6'
  surface-container-high: '#f0e6e0'
  surface-container-highest: '#eae1da'
  on-surface: '#1f1b17'
  on-surface-variant: '#4d4540'
  inverse-surface: '#342f2b'
  inverse-on-surface: '#f9efe8'
  outline: '#7e7570'
  outline-variant: '#d0c4be'
  surface-tint: '#625d5b'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1e1b19'
  on-primary-container: '#888380'
  inverse-primary: '#ccc5c2'
  secondary: '#b6191a'
  on-secondary: '#ffffff'
  secondary-container: '#d9352f'
  on-secondary-container: '#fffbff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1c1c16'
  on-tertiary-container: '#86847c'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e9e1dd'
  primary-fixed-dim: '#ccc5c2'
  on-primary-fixed: '#1e1b19'
  on-primary-fixed-variant: '#4a4643'
  secondary-fixed: '#ffdad6'
  secondary-fixed-dim: '#ffb4ab'
  on-secondary-fixed: '#410002'
  on-secondary-fixed-variant: '#93000b'
  tertiary-fixed: '#e6e2d9'
  tertiary-fixed-dim: '#c9c6be'
  on-tertiary-fixed: '#1c1c16'
  on-tertiary-fixed-variant: '#484741'
  background: '#fff8f5'
  on-background: '#1f1b17'
  surface-variant: '#eae1da'
  background-paper: '#FAF6ED'
  surface-muted: '#E7E2D4'
  warning-red: '#B91C1C'
  wago-blue: '#457B9D'
  kango-green: '#2D6A4F'
  gairaigo-orange: '#D97706'
  onomatopoeia-purple: '#7E57C2'
typography:
  card-kanji:
    fontFamily: Noto Serif JP
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  card-kanji-mobile:
    fontFamily: Noto Serif JP
    fontSize: 36px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.1em
  japanese-reading:
    fontFamily: Noto Serif JP
    fontSize: 20px
    fontWeight: '400'
    lineHeight: 28px
  ruby-text:
    fontFamily: Noto Serif JP
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  container-max: 1024px
  margin-page: 2rem
  gutter-grid: 1.5rem
  card-padding: 3rem
  card-padding-mobile: 1.5rem
  stack-sm: 0.5rem
  stack-md: 1rem
  stack-lg: 2rem
---

## Brand & Style

The design system is built upon the philosophy of **"Intellectual Restraint."** It caters to intermediate Japanese learners who seek clarity over clutter. The aesthetic is **Minimalist and Typography-focused**, drawing inspiration from early 20th-century linguistic projects and modern archival tools. 

The goal is to facilitate the "Naruhodo" (I see!) moment through a spacious layout that treats each word as an artifact. The interface should feel like a premium physical flashcard set—tactile, intentional, and calm. It avoids typical gamification tropes in favor of a sophisticated, academic environment that rewards focus.

Key stylistic markers include:
- **Generous White Space:** To reduce cognitive load during study.
- **Micro-interactions:** Subtle transitions when flipping cards or toggling kanji readings.
- **Editorial Hierarchy:** Using high-quality serif typography for Japanese characters to emphasize their structural beauty.

## Colors

The palette is anchored by an **off-white "paper" background** (`#FAF6ED`) and **deep charcoal text** (`#1C1917`) to mimic a printed manuscript. This high-contrast pairing ensures legibility and reduces eye strain compared to pure black on white.

- **Primary:** Deep Charcoal for all core UI text and structural elements.
- **Secondary (Warning):** A refined 'Warning Red' reserved exclusively for "False Friends" and critical linguistic traps. It should be used sparingly to maintain its impact.
- **Tertiary/Accents:** Muted, desaturated tones are used for word classification tags (Wago, Kango, Gairaigo). These colors provide categorization without breaking the minimalist harmony.
- **Neutral:** Warm grays and beige tones used for borders, secondary information (e.g., POS tags), and inactive states.

## Typography

Typography is the primary vehicle for the "Naruhodo" experience. 

- **Japanese Characters:** Use **Noto Serif JP** (or a high-quality Mincho equivalent). The serif strokes highlight the calligraphic origin of the characters, making them feel more like "objects of study" rather than generic UI text.
- **UI & Chinese Meaning:** Use **Inter**. It provides a clean, neutral, and highly legible counterpoint to the decorative nature of the Japanese serif.
- **Visual Scale:** 
    - The **Card Kanji** is the hero element, centered and large. 
    - **Label-caps** are used for metadata like "Part of Speech" or "Frequency Rank" to create a distinct visual layer.
    - **Ruby text** (furigana) must be rendered clearly above the kanji, appearing only when the toggle is active.

## Layout & Spacing

The layout follows a **Fixed Grid** philosophy for the central content, ensuring that the word cards remain the focal point regardless of screen size. 

- **Desktop:** A 12-column grid with a narrow container (max 1024px) to keep line lengths comfortable for reading definitions and example sentences.
- **Flashcard Focus:** The card itself uses generous internal padding (`3rem`) to create a "stage" for the kanji.
- **Mobile:** Transition to a single-column layout. Margins reduce to `1rem` on sides to maximize card width for readability.
- **Rhythm:** Use an 8px base spacing system. Vertical stacks of information (Word -> Reading -> Meaning -> Example) should use consistent gaps to reinforce relationships.

## Elevation & Depth

This system avoids heavy shadows and skeuomorphism in favor of **Tonal Layers** and **Low-contrast Outlines**.

- **Surfaces:** The main background is the "Base" layer. Cards and search inputs sit on a slightly elevated surface, distinguished by a subtle border (`1px solid #E7E2D4`) rather than a shadow.
- **Active States:** When a card is flipped or an item is hovered, a soft, tinted ambient shadow may be used to provide a "tactile" feedback, but it should be nearly imperceptible.
- **Focus:** The search bar and active inputs use a crisp, 2px border of the Primary color to indicate focus, maintaining the high-contrast, sharp aesthetic.

## Shapes

The shape language is **Soft** but disciplined. 

- **Buttons & Cards:** Use a `0.25rem` (Soft) radius. This provides a hint of approachability and warmth without looking "bubbly" or unprofessional.
- **Tags/Chips:** Category labels (e.g., 和語) use a slightly more rounded corner (`0.5rem`) to distinguish them as discrete interactive or metadata units.
- **Search Bar:** A simple rectangle with a soft radius, emphasizing the "tool" nature of the product.

## Components

### Word Cards
The centerpiece of the UI. 
- **Front:** Center-aligned Kanji in `card-kanji` style. 
- **Back:** Top-aligned reading with a horizontal divider separating the Japanese word from its Chinese meaning and example sentences.
- **False Friend Badge:** A small, red icon or text label in the top-right corner of the card.

### Category Chips
Small, desaturated pills. The text should be `label-caps`. 
- **Wago:** Muted Blue background with dark text.
- **Kango:** Muted Green background.
- **Gairaigo:** Muted Orange background.

### Inputs (Search)
A full-width input with a prominent `/` keyboard shortcut hint on the right side. The border is minimal, only becoming prominent when focused.

### Toggles (Furigana / Script)
Toggle switches should be understated—simple text-based toggles with an underline or background fill for the active state, reinforcing the "typography-first" approach.

### Example Sentences
Rendered in a smaller body size. Japanese parts of the sentence should retain the Serif font, while the Chinese translation uses the Sans-serif font to help the brain switch modes between the "Object of Study" and the "Explanation."