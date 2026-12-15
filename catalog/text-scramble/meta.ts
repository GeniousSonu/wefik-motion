import type { ComponentMeta } from '../types'

export const textScramble: ComponentMeta = {
  name: 'text-scramble',
  title: 'Text Scramble',
  description: 'Random characters settle into your words, left to right.',
  category: 'text',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/ui/text-scramble.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'duration', type: 'number', default: '900', description: 'Length of the effect in milliseconds.' },
    { name: 'trigger', type: "'view' | 'hover'", default: "'view'", description: 'What starts it.' },
    { name: 'characters', type: 'string', default: "'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&'", description: 'Pool the random characters are drawn from.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Motion that unfolds' },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 200, max: 3000, step: 100, default: 900 },
    { type: 'select', prop: 'trigger', label: 'Trigger', options: ['view', 'hover'], default: 'view' },
    { type: 'text', prop: 'characters', label: 'Scramble letters', default: 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&' },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 24, max: 96, step: 2, default: 48, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '#65a30d', demoOnly: true },
  ],
  usage: `import { TextScramble } from '@/components/ui/text-scramble'

export function Example() {
  return <TextScramble as="h2" text="Access granted" />
}`,
  related: ['character-reveal', 'animated-counter'],
}
