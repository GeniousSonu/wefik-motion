import type { ComponentMeta } from '../types'

export const textTicker: ComponentMeta = {
  name: 'text-ticker',
  title: 'Text Ticker',
  description: 'A seamless marquee that scrolls a list of phrases continuously at a fixed speed, pausing on hover or focus.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['marquee', 'ticker', 'scrolling text', 'infinite scroll text', 'news ticker', 'announcement bar'],
  about: {
    use: 'Use it for social proof rows ("Used by Acme, Globex, Umbrella Corp…"), feature lists, announcement banners or decorative text bands on landing pages. Keep each phrase short and self-contained since the user may enter or leave the viewport mid-phrase. Pause on hover respects the expectation that the user wants to read a specific item.',
    how: 'The item list is duplicated into a single flex row. A CSS animation shifts the whole row by exactly 50% of its own width, which is the length of one copy, then loops seamlessly. The duration is computed once after mount from the measured width divided by the speed in px/s. Hover and focus pause the animation via a data attribute toggling animation-play-state. Off-screen, reduced motion and prefers-reduced-motion all pause or stop the animation.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen', 'use-motion-safe'],
  files: [{ path: 'registry/ui/text-ticker.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'string[]', description: 'Array of phrases to scroll.' },
    { name: 'speed', type: 'number', default: '60', description: 'Pixels per second.' },
    { name: 'separator', type: 'string', default: "'·'", description: 'Separator between items.' },
    { name: 'direction', type: "'left' | 'right'", default: "'left'", description: 'Scroll direction.' },
    { name: 'gap', type: 'string', default: "'2em'", description: 'Gap between items as a CSS value.' },
  ],
  controls: [
    { type: 'range', prop: 'speed', label: 'Speed (px/s)', min: 20, max: 200, step: 10, default: 60 },
    { type: 'text', prop: 'separator', label: 'Separator', default: '·' },
    { type: 'select', prop: 'direction', label: 'Direction', options: ['left', 'right'], default: 'left' },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 16, max: 96, step: 2, default: 44, demoOnly: true },
  ],
  snippet: {
    children: `items={['Ship faster', 'Build better', 'Zero boilerplate', 'Open source', 'Fully typed']}`,
  },
  usage: `import { TextTicker } from '@/components/ui/text-ticker'

export function Example() {
  return (
    <TextTicker
      items={['Ship faster', 'Build better', 'Zero boilerplate', 'Open source', 'Fully typed']}
      speed={60}
    />
  )
}`,
  related: ['word-rotate', 'shimmer-text', 'gradient-text'],
}
