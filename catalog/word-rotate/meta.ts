import type { ComponentMeta } from '../types'

export const wordRotate: ComponentMeta = {
  name: 'word-rotate',
  title: 'Word Rotate',
  description: 'A sentence with one slot that swaps through a list of words, sliding, blurring or flipping.',
  category: 'text',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/word-rotate.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The text, with the rotating words in braces and separated by bars: Make it {fast|clean|yours}.' },
    { name: 'interval', type: 'number', default: "2000", description: 'Milliseconds each word stays.' },
    { name: 'effect', type: "'slide' | 'blur' | 'flip'", default: "'slide'", description: 'How one word gives way to the next.' },
    { name: 'duration', type: 'number', default: "600", description: 'Milliseconds a change takes.' },
    { name: 'highlight', type: 'string', description: 'Colour of the rotating word, as a hex value.' },
    { name: 'wordClassName', type: 'string', description: 'Classes for the rotating word alone, such as a different font or size.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text ({a|b|c} rotates)', default: 'Make it {fast|clean|yours}.' },
    { type: 'select', prop: 'effect', label: 'Effect', options: ['slide', 'blur', 'flip'], default: 'slide' },
    { type: 'range', prop: 'interval', label: 'Hold (ms)', min: 800, max: 5000, step: 100, default: 2000 },
    { type: 'range', prop: 'duration', label: 'Change time (ms)', min: 200, max: 1500, step: 50, default: 600 },
    { type: 'color', prop: 'highlight', label: 'Word colour', default: '' },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 16, max: 96, step: 2, default: 28, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '', demoOnly: true },
  ],
  usage: `import { WordRotate } from '@/components/ui/word-rotate'

export function Example() {
  return <WordRotate as="h2" text="Make it {fast|clean|yours}." effect="blur" />
}`,
  related: ['typewriter-text', 'character-reveal', 'text-scramble'],
}
