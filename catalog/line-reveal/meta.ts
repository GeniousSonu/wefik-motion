import type { ComponentMeta } from '../types'

export const lineReveal: ComponentMeta = {
  name: 'line-reveal',
  title: 'Line Reveal',
  description: 'Lines of text that rise out of nowhere one after another, split where they really wrap.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['text reveal', 'line animation', 'scroll reveal', 'paragraph reveal', 'stagger', 'clip mask'],
  about: {
    use: 'For a statement in large type, an opening paragraph or a pull quote. A line is the natural unit for reading, so this holds up over three or four lines where word-by-word effects start to drag. It suits editorial and portfolio pages. For a single short headline, Blur Text or Outline Text have more to do.',
    how: 'The text is left alone until it is scrolled into view. Only then does WASP measure where the lines break, put each one in a clipping mask and slide it up with a slight tilt. Splitting that late means a resize or a slow font cannot leave it with the wrong lines. Afterwards the text is put back whole, so it goes on wrapping by itself. Reduced motion shows it at once.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp', 'wasp-scroll', 'wasp-text'],
  files: [{ path: 'registry/ui/line-reveal.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'string', description: 'Plain text. It is split where it really wraps.' },
    { name: 'duration', type: 'number', default: '1', description: 'Seconds each line takes to rise.' },
    { name: 'stagger', type: 'number', default: '0.12', description: 'Seconds between lines.' },
    { name: 'tilt', type: 'number', default: '3', description: 'Degrees each line is tilted by before it settles.' },
    { name: 'as', type: 'ElementType', default: '\'p\'', description: 'Element to render, such as h1.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Text', default: 'We make quiet tools for people who would rather be doing the work than talking about the tools.' },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.3, max: 2.5, step: 0.05, default: 1 },
    { type: 'range', prop: 'stagger', label: 'Stagger (s)', min: 0, max: 0.5, step: 0.01, default: 0.12 },
    { type: 'range', prop: 'tilt', label: 'Tilt (deg)', min: -12, max: 12, step: 1, default: 3 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 20, max: 72, step: 2, default: 40, demoOnly: true },
  ],
  usage: `import { LineReveal } from '@/components/ui/line-reveal'

export function Example() {
  return (
    <LineReveal as="h2" className="max-w-xl text-4xl font-medium">
      We make quiet tools for people who would rather be doing the work.
    </LineReveal>
  )
}`,
  related: ['blur-text', 'marker-text', 'scroll-fill-text'],
}
