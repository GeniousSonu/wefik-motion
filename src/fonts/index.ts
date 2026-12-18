/**
 * Fonts kept in the repo. The root layout puts their `.variable` classes on <html>, so each family is
 * available as a CSS variable everywhere. None is preloaded, and the browser only downloads a file when
 * some text on the page actually uses it. In a component:
 *
 *   className="font-[family-name:var(--font-space-grotesk)] font-light"
 *
 * All four families are under the SIL Open Font License 1.1 (see README.md).
 */
import localFont from 'next/font/local'

/** A geometric sans with character: good for headings and big numbers. Weights 300–700. */
export const spaceGrotesk = localFont({
  src: './SpaceGrotesk-Variable.woff2',
  variable: '--font-space-grotesk',
  weight: '300 700',
  display: 'swap',
  preload: false,
})

/** A clean developer mono with tall letters: good for code and values. Weights 100–800. */
export const jetbrainsMono = localFont({
  src: './JetBrainsMono-Variable.woff2',
  variable: '--font-jetbrains-mono',
  weight: '100 800',
  display: 'swap',
  preload: false,
})

/** A wide, friendly sans: good for labels and buttons. Weights 100–800. */
export const sora = localFont({
  src: './Sora-Variable.woff2',
  variable: '--font-sora',
  weight: '100 800',
  display: 'swap',
  preload: false,
})

/** An elegant condensed serif: good as a single accent word in a headline. One weight, with italic. */
export const instrumentSerif = localFont({
  src: [
    { path: './InstrumentSerif-Regular.woff2', weight: '400', style: 'normal' },
    { path: './InstrumentSerif-Italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-instrument-serif',
  display: 'swap',
  preload: false,
})
