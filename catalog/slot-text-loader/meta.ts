import type { ComponentMeta } from '../types'

export const slotTextLoader: ComponentMeta = {
  name: 'slot-text-loader',
  title: 'Slot Text Loader',
  description: 'Every letter spins like a slot machine reel and locks onto the word, left to right, then spins again.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['slot machine', 'reel animation', 'spinning letters', 'rolling text', 'split flap style', 'casino'],
  about: {
    use: 'Good where chance or departure boards are part of the story: a raffle draw screen, a betting or game lobby, a flight app fetching arrivals. It lands on your word and then spins again, so it works as a loader and not as a one-off reveal. For letters that settle once, use Text Scramble.',
    how: 'Each character is a clipped column of pseudo-random capitals and digits ending in the real letter, translated by a CSS keyframe with a delay per position. The letters are seeded, so server and browser render the same reels. Longer words mean more elements. No script per frame, paused off screen. Reduced motion shows the finished word, still.',
  },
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
