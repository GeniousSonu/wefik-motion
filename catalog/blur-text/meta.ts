import type { ComponentMeta } from '../types'

export const blurText: ComponentMeta = {
  name: 'blur-text',
  title: 'Blur Text',
  description: 'A sentence that comes into focus word by word, or letter by letter, the first time it is seen.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['blur reveal', 'focus text', 'word stagger', 'text reveal', 'scroll reveal', 'fade in text'],
  about: {
    use: 'For the first line of a page or a section, where the words are the picture. It is gentler than a typewriter and quicker to read, because every word is roughly in place from the start. Keep it to a sentence or two: at the default pace twelve words take under two seconds, and a paragraph would keep people waiting. For longer passages, Line Reveal brings in a line at a time.',
    how: 'WASP splits the text, then plays opacity, blur and a small rise with a stagger when the text scrolls into view. When the last word has landed the split is undone, so the page is left with plain text that wraps and selects as usual. Blur is the costly part, and it only runs for that moment. Screen readers get the whole sentence at once, and with reduced motion it is simply there.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp', 'wasp-scroll', 'wasp-text'],
  files: [{ path: 'registry/ui/blur-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'by', type: '\'words\' | \'chars\'', default: '\'words\'', description: 'What comes into focus one after another.' },
    { name: 'blur', type: 'number', default: '12', description: 'How far out of focus each piece starts, in pixels.' },
    { name: 'duration', type: 'number', default: '0.9', description: 'Seconds each piece takes.' },
    { name: 'stagger', type: 'number', default: '0.08', description: 'Seconds between one piece and the next.' },
    { name: 'as', type: 'ElementType', default: '\'p\'', description: 'Element to render, such as h1.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Ideas come into focus when you give them space' },
    { type: 'select', prop: 'by', label: 'By', options: ['words', 'chars'], default: 'words' },
    { type: 'range', prop: 'blur', label: 'Blur (px)', min: 0, max: 40, step: 1, default: 12 },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.2, max: 2.5, step: 0.05, default: 0.9 },
    { type: 'range', prop: 'stagger', label: 'Stagger (s)', min: 0, max: 0.3, step: 0.01, default: 0.08 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 20, max: 88, step: 2, default: 48, demoOnly: true },
  ],
  usage: `import { BlurText } from '@/components/ui/blur-text'

export function Example() {
  return <BlurText as="h1" text="Ideas come into focus when you give them space" className="text-5xl font-medium" />
}`,
  related: ['line-reveal', 'character-reveal', 'outline-text'],
}
