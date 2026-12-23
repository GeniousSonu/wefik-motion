import type { ComponentMeta } from '../types'

export const isometricStack: ComponentMeta = {
  name: 'isometric-stack',
  title: 'Isometric Stack',
  description: 'Plates drawn in isometric view that part around the one you point at, with their names beside them.',
  category: 'three-d',
  addedIn: '0.4.0',
  tags: ['exploded view', 'layer diagram', 'isometric', 'architecture diagram', 'how it works'],
  about: {
    use: 'For explaining something made of layers: what sits under a road, how a jacket is built, the parts of a system. Four to six layers are easy to follow. The list beside the drawing does the explaining, so the words matter more than what is on the plates. If the order means nothing, a grid of cards is more honest.',
    how: 'Each plate is a square turned into true isometric projection with a CSS transform, stacked by moving it up or down the page. Picking one lifts everything above it and lowers everything below. Pointing at a plate or its name, pressing it, or tabbing through the names all do the same. The drawing is hidden from screen readers, which get the list. Reduced motion parts the plates at once.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/isometric-stack.tsx', type: 'registry:ui' }],
  props: [
    { name: 'layers', type: 'StackLayer[]', description: 'From top to bottom, each { title, text, face }.' },
    { name: 'spread', type: 'number', default: '44', description: 'Pixels between plates at rest.' },
    { name: 'lift', type: 'number', default: '34', description: 'Extra pixels that open around the picked one.' },
    { name: 'size', type: 'number', default: '190', description: 'Edge of a plate in pixels.' },
    { name: 'defaultPicked', type: 'number | null', default: 'null', description: 'The layer that is picked at first.' },
    { name: 'accent', type: 'string', description: 'Colour of the picked plate, as a CSS colour.' },
    { name: 'plate', type: 'string', description: 'Colour of the other plates, as a CSS colour.' },
  ],
  controls: [
    { type: 'range', prop: 'spread', label: 'Spread', min: 12, max: 80, step: 2, default: 44 },
    { type: 'range', prop: 'lift', label: 'Lift', min: 0, max: 80, step: 2, default: 34 },
    { type: 'range', prop: 'size', label: 'Plate size', min: 100, max: 260, step: 5, default: 190 },
    { type: 'color', prop: 'accent', label: 'Accent', default: '' },
  ],
  playable: true,
  usage: `import { IsometricStack } from '@/components/ui/isometric-stack'

export function Example() {
  return <IsometricStack layers={[{ title: 'Shell', text: 'Keeps the rain off' }, { title: 'Fleece', text: 'Holds the warmth' }, { title: 'Mesh', text: 'Lets sweat out' }]} />
}`,
  related: ['line-layers', 'device-mockup', 'bento-grid'],
}
