import type { ComponentMeta } from '../types'

export const gooeyLoader: ComponentMeta = {
  name: 'gooey-loader',
  title: 'Gooey Loader',
  description: 'Blobs of ink that pinch off a pulsing core and melt back into it, drawn with an SVG goo filter.',
  category: 'loaders',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/gooey-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '88', description: 'Width and height in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the blobs, as a hex value. The surrounding text colour when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'blobs', type: 'number', default: '5', description: 'How many blobs pinch off from the core.' },
    { name: 'label', type: 'string', default: "'Loading'", description: 'What a screen reader says.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size', min: 24, max: 160, step: 4, default: 88 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'blobs', label: 'Blobs', min: 2, max: 8, step: 1, default: 5 },
  ],
  usage: `import { GooeyLoader } from '@/components/ui/gooey-loader'

export function Example() {
  return <GooeyLoader label="Saving your work" />
}`,
  related: ['ring-loader', 'radar-loader', 'cube-loader'],
}
