import type { ComponentMeta } from '../types'

export const scrollFillText: ComponentMeta = {
  name: 'scroll-fill-text',
  title: 'Scroll Fill Text',
  description: 'A paragraph whose words light up progressively as the reader scrolls past them.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  tags: ['scroll text', 'word reveal', 'fill text', 'read indicator', 'highlight words', 'gradient text scroll'],
  about: {
    use: 'Best for a single pivotal paragraph - a mission statement, a hero tagline or a chapter opener - where the reveal gives the words weight. For long articles this reads as gimmicky; use it sparingly on one or two key passages. It does not work on RTL text without extra care.',
    how: 'WASP splitText wraps each word in a span. A single scrubbed onScroll trigger fires on every scroll frame and sets each word\'s opacity based on how far its index threshold has been crossed. The lag argument (0.3 s) gives the fill a half-step behind the scrollbar, which feels like the words are being read rather than painted mechanically.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll', 'wasp-text', 'use-wasp'],
  files: [{ path: 'registry/ui/scroll-fill-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The paragraph text to light up word by word.' },
    { name: 'fontSize', type: 'string', description: 'Font size as any CSS value, e.g. "2rem".' },
    { name: 'fillEnd', type: 'number', default: '0.65', description: 'How far through the scroll the last word lights up, 0–1.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'The goal was never to build the fastest tool, but to build the right one - the kind that gets out of the way and lets the work speak for itself.' },
    { type: 'range', prop: 'fillEnd', label: 'Fill end (0–1)', min: 0.3, max: 1, step: 0.05, default: 0.65 },
    { type: 'range', prop: 'fontSize', label: 'Font size (px)', min: 16, max: 48, step: 2, default: 24, demoOnly: true },
  ],
  usage: `'use client'

import { ScrollFillText } from '@/components/ui/scroll-fill-text'

export function Example() {
  return (
    <ScrollFillText
      text="The goal was never to build the fastest tool, but to build the right one."
      fontSize="1.5rem"
    />
  )
}`,
  related: ['scroll-reveal', 'draw-on-scroll', 'scroll-zoom'],
}
