import type { ComponentMeta } from '../types'

export const characterReveal: ComponentMeta = {
  name: 'character-reveal',
  title: 'Character Reveal',
  description: 'A heading rises into place one letter or word at a time.',
  category: 'text',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/character-reveal.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'stagger', type: 'number', default: '0.03', description: 'Seconds between one unit and the next.' },
    { name: 'by', type: "'character' | 'word'", default: "'character'", description: 'What animates.' },
    { name: 'once', type: 'boolean', default: 'true', description: 'Stay revealed after the first time.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Every letter arrives' },
    { type: 'range', prop: 'stagger', label: 'Stagger (s)', min: 0.01, max: 0.2, step: 0.01, default: 0.03 },
    { type: 'select', prop: 'by', label: 'Animate by', options: ['character', 'word'], default: 'character' },
  ],
  usage: `import { CharacterReveal } from '@/components/ui/character-reveal'

export function Example() {
  return <CharacterReveal as="h2" by="word" text="Build something that moves" />
}`,
  related: ['text-scramble'],
}
