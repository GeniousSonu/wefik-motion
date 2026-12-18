import type { ComponentMeta } from '../types'

export const slotTextLoader: ComponentMeta = {
  name: 'slot-text-loader',
  title: 'Slot Text Loader',
  description: 'Every letter spins like a slot machine reel and locks onto the word, left to right, then spins again.',
  category: 'loaders',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/slot-text-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', default: "'LOADING'", description: 'The word the reels land on.' },
    { name: 'size', type: 'number', default: '40', description: 'Font size in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the letters, as a hex value. The surrounding text colour when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'spins', type: 'number', default: '9', description: 'How many letters each reel passes before it lands.' },
    { name: 'label', type: 'string', description: 'What a screen reader says. Defaults to the text.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'LOADING' },
    { type: 'range', prop: 'size', label: 'Font size', min: 16, max: 120, step: 2, default: 40 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'spins', label: 'Spins', min: 3, max: 20, step: 1, default: 9 },
  ],
  usage: `import { SlotTextLoader } from '@/components/ui/slot-text-loader'

export function Example() {
  return <SlotTextLoader text="LOADING" />
}`,
  related: ['liquid-text-loader', 'focus-pull-loader', 'text-scramble'],
}
