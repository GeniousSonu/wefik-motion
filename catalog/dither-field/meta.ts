import type { ComponentMeta } from '../types'

export const ditherField: ComponentMeta = {
  name: 'dither-field',
  title: 'Dither Field',
  description: 'Billowing light printed in two colours with an ordered dither, so the soft parts turn into fine, regular patterns. A lamp follows the pointer. One WebGL shader.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['bayer dithering', 'pixel art background', 'two colour', '1 bit', 'retro shader', 'halftone clouds'],
  about: {
    use: 'Chosen for a retro-computing or print-zine mood: indie game sites, synth and record shops, a developer\'s personal page. Two colours make it easy to match a brand. Large pixelSize values become loud. If you would sooner show characters than square cells, Gradient ASCII covers that look.',
    how: 'The shader evaluates drifting cloud noise once per cell and thresholds it against an 8 by 8 ordered matrix, so every square is wholly ink or light. A lamp follows the mouse or finger. It suspends off screen and in hidden tabs. A static CSS dot screen replaces it without WebGL, and reduced motion draws a single frame.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/dither-field.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the field.' },
    { name: 'inkColor', type: 'string', default: "'#0b0c0e'", description: 'The dark colour, as a hex value.' },
    { name: 'lightColor', type: 'string', default: "'#d9d4c7'", description: 'The light colour.' },
    { name: 'pixelSize', type: 'number', default: '3', description: 'Size of one dither cell in CSS pixels.' },
    { name: 'scale', type: 'number', default: '1', description: 'How big the clouds are. Larger numbers make smaller, busier clouds.' },
    { name: 'contrast', type: 'number', default: '1.3', description: 'How hard the light and dark are pushed apart. 1 is soft; 2 leaves few mid-tones.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the light drifts. 0 holds it still.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'The pointer carries a soft lamp.' },
  ],
  controls: [
    { type: 'color', prop: 'inkColor', label: 'Ink', default: '#0b0c0e' },
    { type: 'color', prop: 'lightColor', label: 'Light', default: '#d9d4c7' },
    { type: 'range', prop: 'pixelSize', label: 'Pixel size', min: 1, max: 8, step: 1, default: 3 },
    { type: 'range', prop: 'scale', label: 'Scale', min: 0.4, max: 3, step: 0.05, default: 1 },
    { type: 'range', prop: 'contrast', label: 'Contrast', min: 0.6, max: 2.5, step: 0.05, default: 1.3 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 4, step: 0.1, default: 1 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
  ],
  presets: [
    { name: 'Bone', values: {} },
    { name: 'Signal', values: { inkColor: '#120804', lightColor: '#ff5a1f' } },
    { name: 'Phosphor', values: { inkColor: '#03110a', lightColor: '#7dff9e', pixelSize: 2 } },
    { name: 'Print', values: { inkColor: '#ece7db', lightColor: '#1b1b1f', pixelSize: 4 } },
  ],
  snippet: { children: '<h1>Dither field</h1>' },
  usage: `import { DitherField } from '@/components/ui/dither-field'

export function Example() {
  return (
    <DitherField className="grid min-h-[28rem] place-items-center">
      <h1 className="text-5xl font-semibold text-white">Dither field</h1>
    </DitherField>
  )
}`,
  related: ['gradient-ascii', 'shape-grid'],
}
