import type { ComponentMeta } from '../types'

export const dotGrid: ComponentMeta = {
  name: 'dot-grid',
  title: 'Dot Grid',
  description: 'A grid of dots that swell and lean toward the pointer. Canvas 2D, no WebGL.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['dots', 'grid', 'pointer', 'hover', 'background', 'pattern'],
  about: {
    use: 'Drop it behind a hero or feature section when you want a subtle interactive surface. Good for dark landing pages and product showcases. Skip it when the content already has strong visual texture  -  adding more dots competes with the message.',
    how: 'A Canvas 2D loop draws each dot every frame. Pointer position is written to a ref rather than state, so the canvas reacts instantly without a React re-render. Dots lerp their offset toward the pointer and back over several frames to feel springy. The loop pauses when the element leaves the viewport. On touch it follows a finger drawn sideways, and swiping up or down scrolls the page as always.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/ui/dot-grid.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the dot grid.' },
    { name: 'density', type: 'number', default: '5', description: 'Dots per 100 pixels across.' },
    { name: 'radius', type: 'number', default: '2.5', description: 'Resting radius of a dot in pixels.' },
    { name: 'reach', type: 'number', default: '120', description: 'How far the pointer reaches, in pixels.' },
    { name: 'swell', type: 'number', default: '2.4', description: 'How much dots grow at the centre of the pointer.' },
    { name: 'lean', type: 'boolean', default: 'true', description: 'Whether dots lean toward the pointer.' },
    { name: 'color', type: 'string', description: 'Dot colour. Defaults to a neutral tint that works in light and dark.' },
    { name: 'background', type: 'string', description: 'Background colour.' },
  ],
  controls: [
    { type: 'range', prop: 'density', label: 'Density', min: 1, max: 12, step: 0.5, default: 5 },
    { type: 'range', prop: 'radius', label: 'Dot size', min: 1, max: 8, step: 0.5, default: 2.5 },
    { type: 'range', prop: 'reach', label: 'Pointer reach', min: 40, max: 300, step: 10, default: 120 },
    { type: 'range', prop: 'swell', label: 'Swell', min: 1, max: 6, step: 0.1, default: 2.4 },
    { type: 'boolean', prop: 'lean', label: 'Lean', default: true },
    { type: 'color', prop: 'color', label: 'Dot colour', default: '' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Dense', values: { density: 8, radius: 1.8, swell: 3, reach: 90 } },
    { name: 'Big dots', values: { density: 3, radius: 5, swell: 2, reach: 160 } },
    { name: 'No lean', values: { lean: false, swell: 4, reach: 100 } },
  ],
  snippet: { children: '<h2>Your headline here</h2>' },
  usage: `import { DotGrid } from '@/components/ui/dot-grid'

export function Example() {
  return (
    <DotGrid className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-semibold">Dots that move</h2>
    </DotGrid>
  )
}`,
  related: ['shape-grid', 'blueprint-grid', 'hex-cells'],
}
