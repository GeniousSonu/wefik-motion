import type { ComponentMeta } from '../types'

export const shapeGrid: ComponentMeta = {
  name: 'shape-grid',
  title: 'Shape Grid',
  description: 'A grid of small shapes that swell and spin under the pointer and ripple outward when you click. Plain Canvas 2D.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['interactive grid', 'dot grid', 'cursor ripple', 'confetti background', 'click wave', 'canvas 2d'],
  about: {
    use: 'A friendly, light-weight background for education, design tool and community pages, or a waiting screen people can fiddle with. Pick the shapes and palette to match a brand. The colourful defaults are lively behind text, so try the Dots or Sparse presets there. Iron Filings is the monochrome, physics-like relative.',
    how: 'Plain Canvas 2D draws a lattice of shapes; each grows and turns as the pointer approaches, and a click sends a wave across them. The animation loop sleeps once every shape has settled, so an idle page costs almost nothing. Touch moves and taps work. Under reduced motion it does not animate.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/shape-grid.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the grid. Mark an element with data-shape-mask to keep the shapes clear of it.' },
    { name: 'gap', type: 'number', default: '40', description: 'Distance between shapes in pixels.' },
    { name: 'shape', type: "'mixed' | 'circle' | 'pill' | 'star'", default: "'mixed'", description: 'Which shapes fill the grid.' },
    { name: 'palette', type: '(string | [string, string])[]', description: 'Colours to pick from. A pair of colours makes a gradient shape. Defaults to a bright mix.' },
    { name: 'background', type: 'string', default: "'#080808'", description: 'Colour behind the shapes.' },
    { name: 'radius', type: 'number', default: '30', description: 'How far the pointer reaches, as a percent of the shorter side.' },
    { name: 'speedIn', type: 'number', default: '0.5', description: 'Seconds a shape takes to grow.' },
    { name: 'speedOut', type: 'number', default: '0.6', description: 'Seconds a shape takes to shrink back.' },
    { name: 'restScale', type: 'number', default: '0.09', description: 'Size of a resting shape, as a fraction of its full size.' },
    { name: 'minHoverScale', type: 'number', default: '1', description: 'Smallest size a shape grows to.' },
    { name: 'maxHoverScale', type: 'number', default: '3', description: 'Largest size a shape grows to.' },
    { name: 'waveSpeed', type: 'number', default: '1200', description: 'How fast a click ripple travels, in pixels per second.' },
    { name: 'waveWidth', type: 'number', default: '180', description: 'Width of a click ripple in pixels.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'Let shapes grow under the pointer.' },
    { name: 'clickWave', type: 'boolean', default: 'true', description: 'Send a ripple across the grid on click.' },
    { name: 'introWave', type: 'boolean', default: 'true', description: 'Send a ripple across the grid when it first appears.' },
  ],
  controls: [
    { type: 'select', prop: 'shape', label: 'Shape', options: ['mixed', 'circle', 'pill', 'star'], default: 'mixed' },
    { type: 'select', prop: 'paletteName', label: 'Palette', options: ['Confetti', 'Mono', 'Ocean', 'Sunset', 'Ink'], default: 'Confetti', demoOnly: true },
    { type: 'color', prop: 'background', label: 'Background', default: '#080808' },
    { type: 'range', prop: 'gap', label: 'Gap', min: 16, max: 100, step: 2, default: 40 },
    { type: 'range', prop: 'radius', label: 'Pointer reach', min: 5, max: 80, step: 1, default: 30 },
    { type: 'range', prop: 'speedIn', label: 'Grow time', min: 0.05, max: 3, step: 0.05, default: 0.5 },
    { type: 'range', prop: 'speedOut', label: 'Shrink time', min: 0.05, max: 3, step: 0.05, default: 0.6 },
    { type: 'range', prop: 'restScale', label: 'Resting size', min: 0, max: 0.5, step: 0.01, default: 0.09 },
    { type: 'range', prop: 'minHoverScale', label: 'Min grown size', min: 0.2, max: 4, step: 0.05, default: 1 },
    { type: 'range', prop: 'maxHoverScale', label: 'Max grown size', min: 0.5, max: 6, step: 0.05, default: 3 },
    { type: 'range', prop: 'waveSpeed', label: 'Ripple speed', min: 200, max: 3000, step: 50, default: 1200 },
    { type: 'range', prop: 'waveWidth', label: 'Ripple width', min: 40, max: 500, step: 10, default: 180 },
    { type: 'boolean', prop: 'interactive', label: 'Pointer interaction', default: true },
    { type: 'boolean', prop: 'clickWave', label: 'Click ripple', default: true },
    { type: 'boolean', prop: 'introWave', label: 'Intro ripple', default: true },
  ],
  presets: [
    { name: 'Confetti', values: {} },
    { name: 'Dots', values: { shape: 'circle', gap: 28, restScale: 0.12, maxHoverScale: 2.2, paletteName: 'Ocean' } },
    { name: 'Pills', values: { shape: 'pill', gap: 46, maxHoverScale: 2.6, paletteName: 'Sunset' } },
    { name: 'Stars', values: { shape: 'star', gap: 52, maxHoverScale: 3.5, restScale: 0.07 } },
    { name: 'Fine mist', values: { gap: 20, restScale: 0.15, minHoverScale: 0.6, maxHoverScale: 1.6, radius: 22, paletteName: 'Mono' } },
    { name: 'Big ripple', values: { waveSpeed: 600, waveWidth: 420, maxHoverScale: 4, radius: 45, gap: 36 } },
    { name: 'Calm sea', values: { paletteName: 'Ocean', shape: 'circle', speedIn: 1.4, speedOut: 2.2, waveSpeed: 500, waveWidth: 300, gap: 34, background: '#06121c' } },
    { name: 'Sparse', values: { gap: 80, restScale: 0.2, maxHoverScale: 2, shape: 'star', paletteName: 'Sunset' } },
    { name: 'Snappy', values: { speedIn: 0.15, speedOut: 0.25, radius: 20, maxHoverScale: 4, waveSpeed: 2200 } },
    { name: 'Ink on paper', values: { paletteName: 'Ink', background: '#f5f5f4', shape: 'mixed', restScale: 0.22, gap: 34 } },
    { name: 'Hands off', values: { interactive: false, clickWave: false, waveSpeed: 400, waveWidth: 500 } },
  ],
  snippet: { children: '<h1 data-shape-mask>Shape grid</h1>' },
  usage: `import { ShapeGrid } from '@/components/ui/shape-grid'

export function Example() {
  return (
    <ShapeGrid className="grid min-h-[28rem] place-items-center">
      <h1 data-shape-mask className="text-5xl font-semibold text-white">
        Shape grid
      </h1>
    </ShapeGrid>
  )
}`,
  related: ['string-planet', 'audio-waves'],
}
