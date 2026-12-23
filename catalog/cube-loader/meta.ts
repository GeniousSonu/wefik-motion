import type { ComponentMeta } from '../types'

export const cubeLoader: ComponentMeta = {
  name: 'cube-loader',
  title: 'Cube Loader',
  description: 'A wireframe cube turning in real 3D, with a solid cube spinning the other way inside it.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['3d spinner', 'wireframe', 'css 3d transforms', 'rotating box', 'geometric loader', 'loading animation'],
  about: {
    use: 'Fits products that deal in objects and space: a 3D model viewer fetching a mesh, a storage or packaging app, a blockchain explorer waiting on a block. It occupies a square of its own, so it belongs in an empty panel or a full-page wait and not beside a line of text, where Ring Loader fits.',
    how: 'Twelve plain spans form two nested cubes using CSS preserve-3d and perspective; the outer tumbles slowly and the solid core spins the other way. The browser composites the transforms without any script per frame, canvas or library. Colour follows the surrounding text unless set. It pauses off screen, and reduced motion holds the cube at a fixed angle.',
  },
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
