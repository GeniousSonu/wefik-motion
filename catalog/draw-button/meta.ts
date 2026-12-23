import type { ComponentMeta } from '../types'

export const drawButton: ComponentMeta = {
  name: 'draw-button',
  title: 'Draw Button',
  description: 'A ghost button whose border draws itself around the perimeter on hover and focus.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['border draw', 'outline button', 'stroke animation', 'ghost button', 'svg border', 'hover border'],
  about: {
    use: 'Use it for secondary actions that should feel lightweight but polished, the drawing border draws attention without competing with a solid fill. It is particularly effective on cards or sections where the surrounding content is busy. For a primary action, pair it with a filled button nearby.',
    how: 'An SVG rect sits inside the button with pathLength="1", which normalises the perimeter to a unit length. Setting stroke-dasharray and stroke-dashoffset to 1 hides the stroke; a CSS hover rule transitions stroke-dashoffset to 0 so the line travels round the rectangle. No JavaScript measures the button size. Reduced motion shows the border immediately.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/draw-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'strokeColor', type: 'string', description: 'Stroke colour. Defaults to currentColor.' },
    { name: 'strokeWidth', type: 'number', default: '1.5', description: 'Stroke width in pixels.' },
    { name: 'duration', type: 'number', default: '0.45', description: 'Seconds the draw animation takes.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", default: "'md'", description: 'Corner rounding. full gives a pill shape.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'color', prop: 'strokeColor', label: 'Stroke colour', default: '' },
    { type: 'range', prop: 'strokeWidth', label: 'Stroke width', min: 1, max: 4, step: 0.5, default: 1.5 },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.1, max: 1.5, step: 0.05, default: 0.45 },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'radius', label: 'Radius', options: ['none', 'sm', 'md', 'lg', 'full'], default: 'md' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `import { DrawButton } from '@/components/ui/draw-button'

export function Example() {
  return <DrawButton radius="full">Learn more</DrawButton>
}`,
  related: ['fill-button', 'sheen-button', 'roll-button'],
}
