# Fonts

Latin-subset `.woff2` files kept in the repo for use in later components. Import them from `@/fonts`.

| File | Family | Weights | Source |
| --- | --- | --- | --- |
| `SpaceGrotesk-Variable.woff2` | Space Grotesk | 300–700 | `@fontsource-variable/space-grotesk` |
| `JetBrainsMono-Variable.woff2` | JetBrains Mono | 100–800 | `@fontsource-variable/jetbrains-mono` |
| `Sora-Variable.woff2` | Sora | 100–800 | `@fontsource-variable/sora` |
| `InstrumentSerif-Regular.woff2`, `InstrumentSerif-Italic.woff2` | Instrument Serif | 400 | `@fontsource/instrument-serif` |

Downloaded from the Fontsource packages on jsDelivr (2026-12-18). All four families are licensed under the
SIL Open Font License 1.1, which allows use, embedding and redistribution, including in a component registry,
provided the license travels with the font files.

The site's own fonts (Geist, Geist Mono, Big Shoulders) are still loaded from Google Fonts in `src/app/layout.tsx`.
