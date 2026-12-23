import type { ComponentMeta } from '../types'

export const paperTexture: ComponentMeta = {
  name: 'paper-texture',
  title: 'Paper Texture',
  description: 'A still paper, linen, or film-grain texture laid over any background. SVG turbulence, no motion.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['paper', 'texture', 'grain', 'noise', 'linen', 'still', 'background', 'svg'],
  about: {
    use: 'Adds tactile depth to editorial, blog, landing, and portfolio pages without any animation cost. Pairs well with warm backgrounds and serif type. Use at a low intensity (0.04–0.12) so the texture reads as surface quality rather than visual noise. No motion means no power draw and no issue with `prefers-reduced-motion`.',
    how: 'An SVG `feTurbulence` filter is defined in a hidden `<svg>` element. A full-bleed `<span>` applies the filter over a solid fill rectangle, then composites it onto the background. The blend mode (multiply, soft-light, or overlay) depends on the variant. No canvas, no JavaScript, no animation.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/paper-texture.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the texture.' },
    { name: 'variant', type: "'paper' | 'linen' | 'noise' | 'grain'", default: "'paper'", description: 'Texture style.' },
    { name: 'background', type: 'string', description: 'Background colour of the surface.' },
    { name: 'intensity', type: 'number', default: '0.08', description: 'Strength of the texture overlay, from 0 to 1.' },
    { name: 'color', type: 'string', description: 'Colour of the texture fibres or grain.' },
  ],
  controls: [
    { type: 'select', prop: 'variant', label: 'Variant', options: ['paper', 'linen', 'noise', 'grain'], default: 'paper' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
    { type: 'range', prop: 'intensity', label: 'Intensity', min: 0.01, max: 0.5, step: 0.01, default: 0.08 },
    { type: 'color', prop: 'color', label: 'Grain colour', default: '#888888' },
  ],
  presets: [
    { name: 'Paper', values: {} },
    { name: 'Linen', values: { variant: 'linen', background: '#f5f0e8', intensity: 0.12 } },
    { name: 'Dark grain', values: { variant: 'grain', background: '#1a1a1a', color: '#cccccc', intensity: 0.1 } },
    { name: 'Heavy noise', values: { variant: 'noise', intensity: 0.2 } },
  ],
  snippet: { children: '<p>Your content here</p>' },
  usage: `import { PaperTexture } from '@/components/ui/paper-texture'

export function Example() {
  return (
    <PaperTexture variant="linen" background="#f5f0e8" className="grid min-h-80 place-items-center rounded-2xl">
      <p className="text-stone-800 font-serif text-2xl">Words on paper</p>
    </PaperTexture>
  )
}`,
  related: ['soft-gradient', 'contour-pattern', 'blueprint-grid'],
}
