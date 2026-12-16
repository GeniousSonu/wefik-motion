# Changelog

## Unreleased

- Liquid Glass: Glass Slider, Glass Switch, Glass Segmented Control, Glass Button and Glass Card. Small moving parts (slider thumb, switch knob, segmented pill) bend the page behind them in Chromium and fall back to frosted glass elsewhere; cards and buttons are always frosted glass, so a screen full of controls stays smooth. No extra packages.
- A theme button on every preview switches just the component between light and dark, without changing the whole site. The Background buttons only change the background.
- Color Picker: `theme` (auto, light or dark) and `surface` (paint the panel any colour; text and controls adjust to stay readable).
- Image Dissolve now follows whichever box it sits in, not only the page. Its preview scrolls like a real page, with a switch to hand control to the Progress slider. It now finishes dissolving as the picture reaches the top of the view, instead of only after it has left, and a fast scroll past no longer leaves it half-dissolved.
- More options on every component: button size, style and shape; tilt card perspective and glare strength; spotlight falloff; dock icon size; image trail size and tilt; character reveal speed and direction; aurora blur. The preview panels also gained controls for colours, fonts, prefixes and more.
- Color Picker: a panel with Grid, Spectrum and Slider views, opacity, an eyedropper where the browser has one, and saved colours. No extra packages.
- Code blocks can be read as TypeScript or JavaScript. The choice is remembered and applies to every block.
- A new Wefik Motion logo (three stacked diamonds) in the header, the favicon and the home page art.
- A Replay button above the preview runs one-time animations again (text scramble, character reveal and the like).
- The settings panel has its own dropdown list in place of the browser menu.

## 0.1.0 (2026-12-15)

- 12 components: magnetic, liquid metal and 3D push buttons; text scramble, character reveal and animated counter; cursor spotlight, image trail, tilt card, glass dock, aurora background and image dissolve.
- Each has reduced-motion, touch and keyboard behaviour.
- shadcn-compatible registry, verified by installing into clean Next.js and Vite apps.
- Documentation site with live playground, install command, source, props, search and guides.
- Dark and light themes: monochrome surfaces, a shared sidebar, framed previews, a preview settings panel and phone, tablet and desktop previews.
- A new home page: a centred two-tone hero, a strip of component names, live component cards, a playground with real controls, facts and a footer.
- Versioned release files under /r/v/.
