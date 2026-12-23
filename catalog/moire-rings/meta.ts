import type { ComponentMeta } from '../types'

export const moireRings: ComponentMeta = {
  name: 'moire-rings',
  title: 'Moiré Rings',
  description: 'Two to four fine ring or line patterns slide across each other, and where they overlap, big slow shapes appear that none of them contains. One follows your pointer.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['moire pattern', 'interference', 'op art', 'concentric circles', 'optical illusion', 'line grating'],
  about: {
    use: 'Gallery, design studio, optics and acoustics pages can use its hypnotic quality as a section opener or an event poster backdrop. Fine repeating lines may shimmer on some screens and can trouble sensitive viewers, so avoid it behind reading matter. Light Lines offers a far gentler linear motion.',
    how: 'Two to four ring or line patterns are stroked on Canvas 2D and blended; the large shifting figures come from their overlap alone. One centre leans towards the pointer. The patterns redraw every frame while visible, at up to 1.5 pixel ratio. A dragged finger moves it too, and reduced motion renders one motionless frame.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/moire-rings.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the patterns.' },
    { name: 'background', type: 'string', default: "'#06070d'", description: 'Colour behind the patterns.' },
    { name: 'colors', type: 'string[]', default: "['#22d3ee', '#f472b6', '#facc15']", description: 'Colours of the patterns, one each. They repeat if there are more patterns than colours.' },
    { name: 'mode', type: "'rings' | 'lines'", default: "'rings'", description: 'Rings that spread out from a point, or straight lines that turn about it.' },
    { name: 'layers', type: 'number', default: '2', description: 'How many patterns overlap, from 2 to 4.' },
    { name: 'gap', type: 'number', default: '10', description: 'Distance between rings or lines in pixels.' },
    { name: 'lineWidth', type: 'number', default: '1', description: 'Thickness of a ring or line in pixels.' },
    { name: 'speed', type: 'number', default: '0.4', description: 'How fast the patterns move. 0 holds them still.' },
    { name: 'spread', type: 'number', default: '0.3', description: 'How far apart the centres wander, as a fraction of the shorter side.' },
    { name: 'breathe', type: 'number', default: '0.3', description: 'How much the spacing slowly swells and shrinks, from 0 to 1.' },
    { name: 'opacity', type: 'number', default: '0.7', description: 'Brightness of each pattern, from 0 to 1.' },
    { name: 'follow', type: 'boolean', default: 'true', description: 'Let the first pattern follow the pointer.' },
    { name: 'lightMode', type: 'boolean', default: 'false', description: 'Draw dark patterns with normal blending, for a pale background.' },
  ],
  controls: [
    { type: 'select', prop: 'paletteName', label: 'Palette', options: ['Prism', 'Mono', 'Fire', 'Ocean', 'Ink'], default: 'Prism', demoOnly: true },
    { type: 'color', prop: 'background', label: 'Background', default: '#06070d' },
    { type: 'select', prop: 'mode', label: 'Pattern', options: ['rings', 'lines'], default: 'rings' },
    { type: 'range', prop: 'layers', label: 'Layers', min: 2, max: 4, step: 1, default: 2 },
    { type: 'range', prop: 'gap', label: 'Gap', min: 4, max: 40, step: 1, default: 10 },
    { type: 'range', prop: 'lineWidth', label: 'Line width', min: 0.5, max: 6, step: 0.1, default: 1 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 2, step: 0.05, default: 0.4 },
    { type: 'range', prop: 'spread', label: 'Spread', min: 0, max: 0.6, step: 0.01, default: 0.3 },
    { type: 'range', prop: 'breathe', label: 'Breathe', min: 0, max: 1, step: 0.05, default: 0.3 },
    { type: 'range', prop: 'opacity', label: 'Brightness', min: 0.1, max: 1, step: 0.05, default: 0.7 },
    { type: 'boolean', prop: 'follow', label: 'Follow pointer', default: true },
    { type: 'boolean', prop: 'lightMode', label: 'Light mode', default: false },
  ],
  presets: [
    { name: 'Prism', values: {} },
    { name: 'Grating', values: { mode: 'lines', layers: 2, gap: 8, paletteName: 'Mono', speed: 0.3, spread: 0.2 } },
    { name: 'Triple', values: { layers: 3, gap: 12, paletteName: 'Fire', background: '#0b0504', opacity: 0.6 } },
    { name: 'Quad', values: { layers: 4, gap: 14, spread: 0.4, paletteName: 'Prism', opacity: 0.5, lineWidth: 1.2 } },
    { name: 'Fine mesh', values: { gap: 5, lineWidth: 0.7, layers: 2, speed: 0.25, paletteName: 'Ocean', opacity: 0.85 } },
    { name: 'Lines in motion', values: { mode: 'lines', layers: 3, gap: 10, speed: 0.8, paletteName: 'Ocean', breathe: 0.6 } },
    { name: 'Still', values: { speed: 0, breathe: 0, spread: 0.18, gap: 9 } },
    { name: 'Ink', values: { lightMode: true, background: '#f5f5f4', paletteName: 'Ink', layers: 3, gap: 9, opacity: 0.6, lineWidth: 0.9 } },
  ],
  snippet: { children: '<h1>Moiré rings</h1>' },
  usage: `import { MoireRings } from '@/components/ui/moire-rings'

export function Example() {
  return (
    <MoireRings className="grid min-h-[30rem] place-items-center" colors={['#22d3ee', '#f472b6']}>
      <h1 className="text-5xl font-semibold text-white">Moiré rings</h1>
    </MoireRings>
  )
}`,
  related: ['light-lines', 'iron-filings'],
}
