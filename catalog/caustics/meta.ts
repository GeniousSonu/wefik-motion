import type { ComponentMeta } from '../types'

export const caustics: ComponentMeta = {
  name: 'caustics',
  title: 'Caustics',
  description: 'Light through moving water, falling on the floor of a pool in thin bright lines that split into colour where they are sharpest. The pointer stirs the water. One WebGL shader.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['water effect', 'pool light', 'underwater background', 'ripple shader', 'summer', 'wave refraction'],
  about: {
    use: 'An easy fit for swimming pool, spa, travel, aquarium and drinks brands, and for any hero that should feel cool and bright. The thin moving lines are detailed, so put body text on a solid card above them. Mesh Gradient gives a softer colour field when the water theme is not wanted.',
    how: 'One shader sums travelling waves and works out where they would focus light onto a floor, splitting the sharpest lines into colour, with a fainter second layer below. A mouse or finger pushes a ring outwards and a press makes a bigger one. Paused off screen; without WebGL, a plain radial gradient; reduced motion, a still.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/caustics.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the water.' },
    { name: 'lightColor', type: 'string', default: "'#c6fbff'", description: 'Colour of the light lines, as a hex value.' },
    { name: 'floorColor', type: 'string', default: "'#0a4a5c'", description: 'Colour of the floor the light falls on.' },
    { name: 'backgroundColor', type: 'string', default: "'#02141b'", description: 'Colour at the edges, where the light fades out.' },
    { name: 'depth', type: 'number', default: '1', description: 'How deep the floor lies. Deeper water draws sharper, busier lines.' },
    { name: 'scale', type: 'number', default: '1', description: 'How big the pattern is. Larger numbers make smaller cells.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the water moves. 0 holds it still.' },
    { name: 'grain', type: 'number', default: '0.4', description: 'Film grain over the picture, from 0 to 1.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'The pointer stirs the water, and a press sends out a bigger ring.' },
  ],
  controls: [
    { type: 'color', prop: 'lightColor', label: 'Light', default: '#c6fbff' },
    { type: 'color', prop: 'floorColor', label: 'Floor', default: '#0a4a5c' },
    { type: 'color', prop: 'backgroundColor', label: 'Background', default: '#02141b' },
    { type: 'range', prop: 'depth', label: 'Depth', min: 0.3, max: 2, step: 0.05, default: 1 },
    { type: 'range', prop: 'scale', label: 'Scale', min: 0.4, max: 2.5, step: 0.05, default: 1 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 0, max: 1, step: 0.05, default: 0.4 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
  ],
  presets: [
    { name: 'Pool', values: {} },
    { name: 'Lagoon', values: { lightColor: '#fff6d8', floorColor: '#1f7a6e', backgroundColor: '#062a26' } },
    { name: 'Moonlit', values: { lightColor: '#dfe6ff', floorColor: '#1b2350', backgroundColor: '#05060f', depth: 0.8 } },
    { name: 'Still', values: { speed: 0 } },
  ],
  snippet: { children: '<h1>Caustics</h1>' },
  usage: `import { Caustics } from '@/components/ui/caustics'

export function Example() {
  return (
    <Caustics className="grid min-h-[28rem] place-items-center">
      <h1 className="text-5xl font-semibold text-white">Caustics</h1>
    </Caustics>
  )
}`,
  related: ['eclipse', 'mesh-gradient'],
}
