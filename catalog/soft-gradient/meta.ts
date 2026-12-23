import type { ComponentMeta } from '../types'

export const softGradient: ComponentMeta = {
  name: 'soft-gradient',
  title: 'Soft Gradient',
  description: 'Three blurred colour blobs drift slowly across a dark background, with optional film grain. Pure CSS  -  no canvas.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['gradient', 'aurora', 'blur', 'grain', 'ambient', 'background', 'css'],
  about: {
    use: 'Ideal for hero sections on creative, design-tool, or AI product pages. The drifting blobs suggest movement and depth without demanding attention. Avoid it in utility interfaces where the warm softness clashes with a sharp, data-dense layout.',
    how: 'Each blob is a `<span>` with a `radial-gradient` background, animated by CSS keyframes along a lazy figure-of-eight path. The film grain is an SVG `feTurbulence` filter applied to a small tiling rectangle. Everything pauses under `prefers-reduced-motion`. No JavaScript, no canvas, no requestAnimationFrame.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/soft-gradient.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the gradient.' },
    { name: 'colorA', type: 'string', default: "'#f97316'", description: 'First accent colour.' },
    { name: 'colorB', type: 'string', default: "'#0ea5e9'", description: 'Second accent colour.' },
    { name: 'colorC', type: 'string', default: "'#10b981'", description: 'Third accent colour.' },
    { name: 'background', type: 'string', default: "'#0c0a14'", description: 'Background base colour.' },
    { name: 'grain', type: 'boolean', default: 'true', description: 'Add film grain to the surface.' },
    { name: 'speed', type: 'number', default: '1', description: 'Animation speed  -  1 is default, 0 stops motion.' },
  ],
  controls: [
    { type: 'color', prop: 'colorA', label: 'Colour A', default: '#f97316' },
    { type: 'color', prop: 'colorB', label: 'Colour B', default: '#0ea5e9' },
    { type: 'color', prop: 'colorC', label: 'Colour C', default: '#10b981' },
    { type: 'color', prop: 'background', label: 'Background', default: '#0c0a14' },
    { type: 'boolean', prop: 'grain', label: 'Film grain', default: true },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Dusk', values: { colorA: '#be185d', colorB: '#f97316', colorC: '#1d4ed8', background: '#0a0514' } },
    { name: 'Ocean', values: { colorA: '#0ea5e9', colorB: '#06b6d4', colorC: '#22c55e', background: '#030e1a' } },
    { name: 'Peach', values: { colorA: '#f97316', colorB: '#ec4899', colorC: '#facc15', background: '#12080a' } },
  ],
  snippet: { children: '<h2>Your headline</h2>' },
  usage: `import { SoftGradient } from '@/components/ui/soft-gradient'

export function Example() {
  return (
    <SoftGradient className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-bold text-white">Drift and dream</h2>
    </SoftGradient>
  )
}`,
  related: ['conic-beam', 'wave-layers', 'grid-beams'],
}
