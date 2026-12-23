import type { ComponentMeta } from '../types'

export const characterReveal: ComponentMeta = {
  name: 'character-reveal',
  title: 'Character Reveal',
  description: 'A heading rises into place one letter or word at a time.',
  category: 'text',
  addedIn: '0.1.0',
  tags: ['staggered text', 'letter animation', 'split text', 'heading entrance', 'text on scroll', 'word by word'],
  about: {
    use: 'Made for headings that deserve an entrance, such as the opening line of a landing page or the title of each chapter in a long case study. Avoid it on body copy and on anything users revisit often. For a value that should climb, use Animated Counter, and for text that keeps changing, Typewriter Text.',
    how: 'The string is segmented into words and graphemes, so lines never break mid-word and scripts such as Arabic stay joined. Each unit gets an inline-block span with a CSS transition of opacity and translate, delayed by stagger, triggered by an intersection observer. No animation loop runs. Very long strings mean many elements. Reduced motion shows everything at once, on any device.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/character-reveal.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'stagger', type: 'number', default: '0.03', description: 'Seconds between one unit and the next.' },
    { name: 'by', type: "'character' | 'word'", default: "'character'", description: 'What animates.' },
    { name: 'once', type: 'boolean', default: 'true', description: 'Stay revealed after the first time.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
    { name: 'duration', type: 'number', default: '500', description: 'How long each letter takes to arrive, in milliseconds.' },
    { name: 'direction', type: "'up' | 'down' | 'left' | 'right' | 'none'", default: "'up'", description: 'Where letters come from.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Every letter arrives' },
    { type: 'range', prop: 'stagger', label: 'Stagger (s)', min: 0.01, max: 0.2, step: 0.01, default: 0.03 },
    { type: 'select', prop: 'by', label: 'Animate by', options: ['character', 'word'], default: 'character' },
    { type: 'range', prop: 'duration', label: 'Letter time (ms)', min: 100, max: 2000, step: 50, default: 500 },
    { type: 'select', prop: 'direction', label: 'Direction', options: ['up', 'down', 'left', 'right', 'none'], default: 'up' },
    { type: 'boolean', prop: 'once', label: 'Play once', default: true },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 24, max: 96, step: 2, default: 24, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '', demoOnly: true },
  ],
  usage: `import { CharacterReveal } from '@/components/ui/character-reveal'

export function Example() {
  return <CharacterReveal as="h2" by="word" text="Build something that moves" />
}`,
  related: ['text-scramble'],
}
