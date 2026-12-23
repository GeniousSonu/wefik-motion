import type { ComponentMeta } from '../types'

export const pixelCursor: ComponentMeta = {
  name: 'pixel-cursor',
  fill: true,
  title: 'Pixel Cursor',
  description: 'Grid pixels that light up and fade along the pointer path, leaving a glowing trail on a pixelated canvas.',
  category: 'cursor',
  addedIn: '0.4.0',
  playable: true,
  tags: ['cursor', 'pixel', 'grid', 'trail', 'canvas', 'retro', 'glow', 'pointer'],
  about: {
    use: 'Works well on retro, game, and developer-themed pages. Each cell the pointer passes over lights up and fades independently, so fast moves leave a scattered paint-stroke and slow moves leave dense coverage. The cell size trades between a pixelated feel (large cells) and a fine-grain trail (small cells).',
    how: 'A `Map<string, timestamp>` stores which grid cells are lit. `pointermove` quantises the pointer position to the grid and writes the current timestamp. The raf loop iterates the map, computes age-based alpha, draws filled rects, and evicts expired cells. No setState is used; the canvas is the only output. On touch it follows a finger drawn sideways, and swiping up or down scrolls the page as always.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-raf-loop', 'use-on-screen', 'use-fine-pointer', 'use-motion-safe'],
  files: [{ path: 'registry/ui/pixel-cursor.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content the cursor effect is scoped to.' },
    { name: 'cellSize', type: 'number', default: '20', description: 'Cell size in pixels.' },
    { name: 'color', type: 'string', description: 'Lit pixel colour.' },
    { name: 'background', type: 'string', description: 'Background colour.' },
    { name: 'fadeMs', type: 'number', default: '600', description: 'How long a lit pixel stays bright before fading, in ms.' },
  ],
  controls: [
    { type: 'range', prop: 'cellSize', label: 'Cell size (px)', min: 6, max: 60, step: 2, default: 20 },
    { type: 'range', prop: 'fadeMs', label: 'Fade (ms)', min: 100, max: 2000, step: 100, default: 600 },
    { type: 'color', prop: 'color', label: 'Pixel colour', default: '#22c55e' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Retro', values: { cellSize: 32, color: '#22c55e', background: '#000', fadeMs: 1200 } },
    { name: 'Fine grain', values: { cellSize: 8, color: '#f43f5e', fadeMs: 400 } },
    { name: 'Slow glow', values: { cellSize: 24, fadeMs: 1800, color: '#67e8f9' } },
  ],
  snippet: { children: '<p>Your content</p>' },
  usage: `import { PixelCursor } from '@/components/ui/pixel-cursor'

export function Example() {
  return (
    <PixelCursor background="#0a0a0a" className="min-h-80 p-8">
      <h2 className="text-2xl font-bold text-white">Move your cursor</h2>
    </PixelCursor>
  )
}`,
  related: ['trail-cursor', 'blend-cursor', 'crosshair-cursor'],
}
