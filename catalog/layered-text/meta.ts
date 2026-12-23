import type { ComponentMeta } from '../types'

export const layeredText: ComponentMeta = {
  name: 'layered-text',
  title: 'Layered Text',
  description: 'Solid 3D lettering built from stacked copies of real text, turning towards the pointer.',
  category: 'three-d',
  addedIn: '0.4.0',
  tags: ['3d text', 'extruded text', 'text depth', '3d letters', 'hover'],
  about: {
    use: 'For a single word at a large size: a name, a number, a sale, the title of a game. It has weight and shadow without a 3D model to load. Choose a heavy typeface, since thin strokes show gaps between the copies. A long line becomes hard to read when it turns, so do not use it for sentences.',
    how: 'The front is ordinary text. Behind it stand a dozen copies in the side colour, each pushed back a little further in CSS 3D, close enough to look like one block. Pointer movement sets two variables that turn the block, and it sways slowly when left alone. Copies are hidden from screen readers. Cost rises with the number of layers. Reduced motion shows it at a fixed angle.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/layered-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The word to build.' },
    { name: 'depth', type: 'number', default: '28', description: 'Thickness of the letters in pixels.' },
    { name: 'layers', type: 'number', default: '14', description: 'Copies the thickness is made of.' },
    { name: 'color', type: 'string', description: 'Colour of the front, as a CSS colour.' },
    { name: 'sideColor', type: 'string', description: 'Colour of the sides, as a CSS colour.' },
    { name: 'turn', type: 'number', default: '32', description: 'Most degrees it turns towards the pointer.' },
    { name: 'sway', type: 'boolean', default: 'true', description: 'Sways by itself while nobody points at it.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Solid' },
    { type: 'range', prop: 'depth', label: 'Depth', min: 0, max: 80, step: 1, default: 28 },
    { type: 'range', prop: 'layers', label: 'Layers', min: 2, max: 30, step: 1, default: 14 },
    { type: 'color', prop: 'color', label: 'Front', default: '' },
    { type: 'color', prop: 'sideColor', label: 'Sides', default: '#c2410c' },
    { type: 'range', prop: 'turn', label: 'Turn (deg)', min: 0, max: 60, step: 1, default: 32 },
    { type: 'boolean', prop: 'sway', label: 'Sway', default: true },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 48, max: 220, step: 4, default: 150, demoOnly: true },
  ],
  playable: true,
  usage: `import { LayeredText } from '@/components/ui/layered-text'

export function Example() {
  return <LayeredText text="Solid" sideColor="#c2410c" className="text-9xl" />
}`,
  related: ['outline-text', 'tilt-card', 'image-text'],
}
