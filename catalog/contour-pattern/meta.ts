import type { ComponentMeta } from '../types'

export const contourPattern: ComponentMeta = {
  name: 'contour-pattern',
  title: 'Contour Pattern',
  description: 'A library of still CSS patterns  -  dots, checks, stripes, cross, zigzag and triangles  -  as one component with scale, colour and rotation.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['pattern', 'dots', 'stripes', 'checks', 'grid', 'geometric', 'background', 'css'],
  about: {
    use: 'Useful any time you need a subtle surface texture without animation weight. Each pattern is a tiny tiling SVG data URL, so there is no network request and no canvas. Use it behind cards, sidebars, section breaks, and pricing tables. The optional vignette fades the pattern at the edges.',
    how: 'Each pattern is one small drawing, tiled as a CSS mask over a plain colour. Because the drawing gives only the shape, the colour can be any CSS colour or follow the text, in light and dark. Turning it enlarges the sheet a little so no corner shows. The vignette fades the pattern itself, so it works on every background. Nothing moves and no script runs.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/contour-pattern.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the pattern.' },
    { name: 'pattern', type: "'dots' | 'checks' | 'stripes' | 'cross' | 'zigzag' | 'triangles'", default: "'dots'", description: 'Pattern shape.' },
    { name: 'scale', type: 'number', default: '24', description: 'Scale of the pattern in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the pattern marks. Inherits from text colour.' },
    { name: 'background', type: 'string', description: 'Background colour.' },
    { name: 'vignette', type: 'boolean', default: 'false', description: 'Fade the pattern toward the edges.' },
    { name: 'rotation', type: 'number', default: '0', description: 'Rotate the pattern in degrees.' },
  ],
  controls: [
    { type: 'select', prop: 'pattern', label: 'Pattern', options: ['dots', 'checks', 'stripes', 'cross', 'zigzag', 'triangles'], default: 'dots' },
    { type: 'range', prop: 'scale', label: 'Scale', min: 8, max: 80, step: 2, default: 24 },
    { type: 'range', prop: 'rotation', label: 'Rotation (°)', min: 0, max: 90, step: 5, default: 0 },
    { type: 'boolean', prop: 'vignette', label: 'Vignette', default: false },
    { type: 'color', prop: 'color', label: 'Pattern colour', default: '' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Dots', values: {} },
    { name: 'Graph', values: { pattern: 'cross', scale: 32, color: 'rgba(99,102,241,0.3)', background: '#f8fafc' } },
    { name: 'Diagonal stripes', values: { pattern: 'stripes', rotation: 45, scale: 16 } },
    { name: 'Zigzag', values: { pattern: 'zigzag', scale: 20, vignette: true } },
  ],
  snippet: { children: '<p>Your content</p>' },
  usage: `import { ContourPattern } from '@/components/ui/contour-pattern'

export function Example() {
  return (
    <ContourPattern pattern="dots" className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-semibold">Pattern background</h2>
    </ContourPattern>
  )
}`,
  related: ['paper-texture', 'blueprint-grid', 'dot-grid'],
}
