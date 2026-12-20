import type { ComponentMeta } from '../types'

export const flutedGlass: ComponentMeta = {
  name: 'fluted-glass',
  title: 'Fluted Glass',
  description: 'A slow wash of blue light seen through reeded glass. Each reed bends the light behind it and splits its colours at the edges. A glow follows the pointer. One WebGL shader.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/fluted-glass.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the glass.' },
    { name: 'color', type: 'string', default: "'#1546ef'", description: 'Main colour of the light behind the glass, as a hex value.' },
    { name: 'highlightColor', type: 'string', default: "'#c4ecff'", description: 'Colour of the brightest light and the highlights down each reed.' },
    { name: 'shadowColor', type: 'string', default: "'#061456'", description: 'Colour of the darkest parts.' },
    { name: 'fluteWidth', type: 'number', default: '36', description: 'Width of each reed, in CSS pixels.' },
    { name: 'refraction', type: 'number', default: '0.6', description: 'How strongly the reeds bend the light behind them, from 0 (flat glass) to 1.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the light drifts. 0 holds it still.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'A glow behind the glass follows the pointer.' },
  ],
  controls: [
    { type: 'color', prop: 'color', label: 'Colour', default: '#1546ef' },
    { type: 'color', prop: 'highlightColor', label: 'Highlight', default: '#c4ecff' },
    { type: 'color', prop: 'shadowColor', label: 'Shadow', default: '#061456' },
    { type: 'range', prop: 'fluteWidth', label: 'Reed width', min: 12, max: 120, step: 1, default: 36 },
    { type: 'range', prop: 'refraction', label: 'Refraction', min: 0, max: 1, step: 0.05, default: 0.6 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
  ],
  presets: [
    { name: 'Cobalt', values: {} },
    { name: 'Dusk', values: { color: '#7c3aed', highlightColor: '#fbcfe8', shadowColor: '#1e0b3a' } },
    { name: 'Lagoon', values: { color: '#0d9488', highlightColor: '#ccfbf1', shadowColor: '#042f2e' } },
    { name: 'Wide reeds', values: { fluteWidth: 80, refraction: 0.8 } },
  ],
  snippet: { children: '<h1>Fluted glass</h1>' },
  usage: `import { FlutedGlass } from '@/components/ui/fluted-glass'

export function Example() {
  return (
    <FlutedGlass className="grid min-h-[28rem] place-items-center">
      <h1 className="text-5xl font-semibold text-white">Fluted glass</h1>
    </FlutedGlass>
  )
}`,
  related: ['mesh-gradient', 'ember-slats'],
}
