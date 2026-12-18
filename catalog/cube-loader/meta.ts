import type { ComponentMeta } from '../types'

export const cubeLoader: ComponentMeta = {
  name: 'cube-loader',
  title: 'Cube Loader',
  description: 'A wireframe cube turning in real 3D, with a solid cube spinning the other way inside it.',
  category: 'loaders',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/cube-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '80', description: 'Width and height in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the edges and the core, as a hex value. The surrounding text colour when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'core', type: 'boolean', default: 'true', description: 'Show the solid cube that spins the other way inside.' },
    { name: 'label', type: 'string', default: "'Loading'", description: 'What a screen reader says.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size', min: 24, max: 160, step: 4, default: 80 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'boolean', prop: 'core', label: 'Inner cube', default: true },
  ],
  usage: `import { CubeLoader } from '@/components/ui/cube-loader'

export function Example() {
  return <CubeLoader label="Saving your work" />
}`,
  related: ['helix-loader', 'gooey-loader', 'radar-loader'],
}
