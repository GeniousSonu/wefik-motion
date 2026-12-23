import type { ComponentMeta } from '../types'

export const meshGradient: ComponentMeta = {
  name: 'mesh-gradient',
  title: 'Mesh Gradient',
  description: 'Soft blobs of colour drift and blend into a smooth, blurred wash, with a fine grain on top. Quiet enough to sit behind any text, and one blob gently follows the pointer.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['gradient background', 'blurred blobs', 'grainy gradient', 'soft colours', 'aurora gradient', 'hero backdrop'],
  about: {
    use: 'The safe default behind text: sign-in pages, pricing tables, app headers, empty states. Muted presets work on pale themes with the screen blend off. Because it is so quiet, it will not carry a launch page alone; Eclipse, Light Fall or Fluted Glass make a stronger statement.',
    how: 'A handful of radial blobs drift on a deliberately small Canvas 2D surface that is stretched to fit, with a tiled grain over it, which keeps the cost low without WebGL. One blob eases after the pointer, mouse or finger. It stops when off screen or hidden, and reduced motion paints it once.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/mesh-gradient.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the gradient.' },
    { name: 'colors', type: 'string[]', default: "['#6366f1', '#ec4899', '#22d3ee', '#f59e0b']", description: 'Colours of the soft blobs. Each blob takes the next colour in turn.' },
    { name: 'background', type: 'string', default: "'#0b0b14'", description: 'Colour behind the blobs.' },
    { name: 'blobs', type: 'number', default: '5', description: 'How many blobs, from 2 to 8.' },
    { name: 'size', type: 'number', default: '0.7', description: 'Size of a blob, as a fraction of the longer side.' },
    { name: 'speed', type: 'number', default: '0.25', description: 'How fast the blobs drift. 0 holds them still.' },
    { name: 'softness', type: 'number', default: '0.8', description: 'How softly the colours blend, from 0 to 1. Higher is smoother.' },
    { name: 'grain', type: 'number', default: '0.12', description: 'Strength of the fine grain over the top, from 0 to 1.' },
    { name: 'opacity', type: 'number', default: '0.85', description: 'Brightness of the blobs, from 0 to 1.' },
    { name: 'follow', type: 'boolean', default: 'true', description: 'Let one blob drift toward the pointer.' },
    { name: 'glow', type: 'boolean', default: 'true', description: 'Blend the blobs with a screen effect, for dark backgrounds. Off gives plain layering, better on pale ones.' },
  ],
  controls: [
    { type: 'select', prop: 'paletteName', label: 'Palette', options: ['Dusk', 'Sunrise', 'Ocean', 'Mint', 'Berry', 'Mono', 'Pastel'], default: 'Dusk', demoOnly: true },
    { type: 'color', prop: 'background', label: 'Background', default: '#0b0b14' },
    { type: 'range', prop: 'blobs', label: 'Blobs', min: 2, max: 8, step: 1, default: 5 },
    { type: 'range', prop: 'size', label: 'Blob size', min: 0.3, max: 1.2, step: 0.05, default: 0.7 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 1.5, step: 0.05, default: 0.25 },
    { type: 'range', prop: 'softness', label: 'Softness', min: 0, max: 1, step: 0.05, default: 0.8 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 0, max: 0.5, step: 0.01, default: 0.12 },
    { type: 'range', prop: 'opacity', label: 'Brightness', min: 0.2, max: 1, step: 0.05, default: 0.85 },
    { type: 'boolean', prop: 'follow', label: 'Follow pointer', default: true },
    { type: 'boolean', prop: 'glow', label: 'Screen blend', default: true },
  ],
  presets: [
    { name: 'Dusk', values: {} },
    { name: 'Sunrise', values: { paletteName: 'Sunrise', background: '#1a0b10', blobs: 5, size: 0.75 } },
    { name: 'Ocean', values: { paletteName: 'Ocean', background: '#04101c', blobs: 4, speed: 0.18 } },
    { name: 'Mint', values: { paletteName: 'Mint', background: '#04120f', blobs: 4, grain: 0.18 } },
    { name: 'Berry', values: { paletteName: 'Berry', background: '#12040f', blobs: 6, size: 0.6 } },
    { name: 'Mono', values: { paletteName: 'Mono', background: '#080808', blobs: 4, opacity: 0.5, grain: 0.2 } },
    { name: 'Pastel', values: { paletteName: 'Pastel', background: '#fdf6f0', glow: false, opacity: 0.8, grain: 0.1 } },
    { name: 'Slow', values: { speed: 0.08, softness: 1, size: 0.9 } },
  ],
  snippet: { children: '<h1>Mesh gradient</h1>' },
  usage: `import { MeshGradient } from '@/components/ui/mesh-gradient'

export function Example() {
  return (
    <MeshGradient className="grid min-h-[30rem] place-items-center" colors={['#6366f1', '#ec4899', '#22d3ee']}>
      <h1 className="text-5xl font-semibold text-white">Mesh gradient</h1>
    </MeshGradient>
  )
}`,
  related: ['light-lines', 'moire-rings'],
}
