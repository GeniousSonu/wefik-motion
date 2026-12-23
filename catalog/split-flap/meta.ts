import type { ComponentMeta } from '../types'

export const splitFlap: ComponentMeta = {
  name: 'split-flap',
  title: 'Split Flap',
  description: 'A departure board whose cards flip through the alphabet until the words are right.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['departure board', 'airport board', 'flip board', 'flip clock', 'text animation', 'countdown'],
  about: {
    use: 'For information that changes and is worth watching change: departures, queue numbers, scores, the next session in a schedule. Rows of the same length look best, so set the length and let short words leave blank cards. It is a loud effect. One board on a page is a feature, three are a noise. For plain numbers, Rolling Number is quieter.',
    how: 'Each cell is four half-cards in CSS 3D: the top of the old character falls, then the bottom of the new one lands. On the way it passes a few cards from the drum, as the real ones do, and the number of flips caps how long that can take. There are no timers; each flip starts when the last animation ends. Off screen it waits, and with reduced motion the new text appears straight away.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/split-flap.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'What the board says. Letters are shown as capitals.' },
    { name: 'length', type: 'number', description: 'Fixed number of cells, so a row does not change width with its text.' },
    { name: 'flips', type: 'number', default: '6', description: 'Most cards that pass before a cell settles.' },
    { name: 'duration', type: 'number', default: '0.14', description: 'Seconds one card takes to turn.' },
    { name: 'stagger', type: 'number', default: '0.04', description: 'Seconds between one cell setting off and the next.' },
    { name: 'cardColor', type: 'string', description: 'Colour of the cards, as any CSS colour.' },
    { name: 'textColor', type: 'string', description: 'Colour of the letters, as any CSS colour.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'First row', default: 'Lisbon' },
    { type: 'range', prop: 'flips', label: 'Flips', min: 1, max: 20, step: 1, default: 6 },
    { type: 'range', prop: 'duration', label: 'Flip time (s)', min: 0.06, max: 0.5, step: 0.01, default: 0.14 },
    { type: 'range', prop: 'stagger', label: 'Stagger (s)', min: 0, max: 0.2, step: 0.01, default: 0.04 },
    { type: 'color', prop: 'cardColor', label: 'Card colour', default: '' },
    { type: 'color', prop: 'textColor', label: 'Letter colour', default: '' },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 14, max: 48, step: 1, default: 30, demoOnly: true },
  ],
  usage: `import { SplitFlap } from '@/components/ui/split-flap'

export function Example() {
  return <SplitFlap text="Lisbon" length={9} className="text-3xl" />
}`,
  related: ['rolling-number', 'text-scramble', 'animated-counter'],
}
