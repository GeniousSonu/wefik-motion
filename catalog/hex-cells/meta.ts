import type { ComponentMeta } from '../types'

export const hexCells: ComponentMeta = {
  name: 'hex-cells',
  title: 'Hex Cells',
  description: 'A honeycomb grid where cells light up under the pointer and fade slowly back to dark. Canvas 2D.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  playable: true,
  tags: ['hex', 'honeycomb', 'grid', 'glow', 'hover', 'background', 'canvas'],
  about: {
    use: 'Works well on dark product pages, dashboards, and anywhere you want an interactive surface that feels like a touch interface. The glow spreads outward and fades over time, so moving quickly leaves a colourful trail.',
    how: 'Hexagons are drawn as six-sided canvas paths. Each frame, the pointer position is checked against every hex centre; cells within reach gain brightness. All cells fade by a fixed fraction per millisecond (`decay`). The brightness value is kept outside React state and written directly to the canvas, so there are zero re-renders per frame. On touch it follows a finger drawn sideways, and swiping up or down scrolls the page as always.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/ui/hex-cells.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the grid.' },
    { name: 'size', type: 'number', default: '48', description: 'Edge-to-edge size of a hexagon in pixels.' },
    { name: 'glowColor', type: 'string', description: 'Colour of a lit cell. Defaults to a light blue.' },
    { name: 'lineColor', type: 'string', description: 'Colour of the grid lines. Auto in light/dark.' },
    { name: 'background', type: 'string', description: 'Background colour.' },
    { name: 'reach', type: 'number', default: '140', description: 'How far the pointer lights cells, in pixels.' },
    { name: 'decay', type: 'number', default: '800', description: 'How long a cell glows after the pointer leaves, in ms.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Cell size', min: 20, max: 120, step: 4, default: 48 },
    { type: 'range', prop: 'reach', label: 'Pointer reach', min: 40, max: 300, step: 10, default: 140 },
    { type: 'range', prop: 'decay', label: 'Decay (ms)', min: 100, max: 3000, step: 100, default: 800 },
    { type: 'color', prop: 'glowColor', label: 'Glow colour', default: '' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Small cells', values: { size: 28, reach: 100, decay: 400 } },
    { name: 'Big cells', values: { size: 80, reach: 180, decay: 1200 } },
    { name: 'Warm glow', values: { glowColor: '#f97316', background: '#0a0400' } },
  ],
  snippet: { children: '<h2>Your headline</h2>' },
  usage: `import { HexCells } from '@/components/ui/hex-cells'

export function Example() {
  return (
    <HexCells className="grid min-h-80 place-items-center rounded-2xl" background="#020617">
      <h2 className="text-3xl font-semibold text-white">Hover the grid</h2>
    </HexCells>
  )
}`,
  related: ['dot-grid', 'shape-grid', 'blueprint-grid'],
}
