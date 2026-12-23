import type { ComponentMeta } from '../types'

export const liquidTextLoader: ComponentMeta = {
  name: 'liquid-text-loader',
  title: 'Liquid Text Loader',
  description: 'A word drawn in outline that fills with sloshing liquid, rising and draining on a loop.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['text fill animation', 'wave fill', 'water text', 'outlined word', 'splash screen', 'svg clip path'],
  about: {
    use: 'Meant for a splash screen or app boot where a brand name or short word fills the view, such as a drinks company site or a game intro. Keep it to one word, because the letters are stretched to a fixed width each. The level rises and drains forever and says nothing about real progress.',
    how: 'SVG draws the word twice: an outline, and a clip path through which a wave shape is seen. CSS keyframes slide the wave sideways and move its level up and down. It uses your page font at extra bold. Cost is modest, one clipped path repainting, paused off screen. Reduced motion holds the word filled to a still level.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/liquid-text-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', default: "'Loading'", description: 'The word that fills up.' },
    { name: 'size', type: 'number', default: '56', description: 'Font size in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the letters, as a hex value. The surrounding text colour when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'waves', type: 'number', default: '0.5', description: 'How tall the waves are, from 0 to 1.' },
    { name: 'label', type: 'string', description: 'What a screen reader says. Defaults to the text.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Loading' },
    { type: 'range', prop: 'size', label: 'Font size', min: 16, max: 120, step: 2, default: 56 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'waves', label: 'Wave height', min: 0, max: 1, step: 0.05, default: 0.5 },
  ],
  usage: `import { LiquidTextLoader } from '@/components/ui/liquid-text-loader'

export function Example() {
  return <LiquidTextLoader text="Loading" />
}`,
  related: ['slot-text-loader', 'focus-pull-loader', 'ring-loader'],
}
