import type { ComponentMeta } from '../types'

export const gridBeams: ComponentMeta = {
  name: 'grid-beams',
  title: 'Grid Beams',
  description: 'Light pulses travel along a subtle grid in the background. Pure CSS and inline SVG, no canvas.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['grid', 'light', 'beam', 'lines', 'background', 'css', 'animation'],
  about: {
    use: 'Works well behind feature cards, pricing tables, or any section where you want a techy, lively backdrop without canvas overhead. Each beam sweeps across on its own loop, so the motion feels alive but not distracting. Avoid it on content-heavy pages where reading speed matters.',
    how: 'An SVG `<pattern>` lays down the grid lines as CSS `fill`. Beams are `<rect>` elements painted with a `linearGradient` and driven by a keyframe animation. The whole thing is pure declarative SVG inside a React component; no JavaScript runs per frame. `prefers-reduced-motion` stops all beams.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/grid-beams.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the grid.' },
    { name: 'gap', type: 'number', default: '60', description: 'Spacing between grid lines in pixels.' },
    { name: 'lineColor', type: 'string', description: 'Colour of the grid lines. Inherits from text colour when left out.' },
    { name: 'beamColor', type: 'string', description: 'Colour of the travelling beams. Inherits from text colour when left out.' },
    { name: 'speed', type: 'number', default: '3.5', description: 'How many seconds a beam takes to cross its line.' },
    { name: 'beamWidth', type: 'number', default: '100', description: 'Width of the beam in pixels.' },
    { name: 'background', type: 'string', description: 'Background colour.' },
  ],
  controls: [
    { type: 'range', prop: 'gap', label: 'Grid spacing', min: 20, max: 120, step: 4, default: 60 },
    { type: 'range', prop: 'speed', label: 'Speed (s)', min: 0.5, max: 10, step: 0.5, default: 3.5 },
    { type: 'range', prop: 'beamWidth', label: 'Beam width', min: 40, max: 300, step: 10, default: 100 },
    { type: 'color', prop: 'lineColor', label: 'Line colour', default: '' },
    { type: 'color', prop: 'beamColor', label: 'Beam colour', default: '' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Fine grid', values: { gap: 30, beamWidth: 60, speed: 2.5 } },
    { name: 'Wide beams', values: { gap: 80, beamWidth: 200, speed: 5 } },
    { name: 'Dark tech', values: { background: '#030712', lineColor: '#3b82f6', beamColor: '#60a5fa' } },
  ],
  snippet: { children: '<h2>Your content here</h2>' },
  usage: `import { GridBeams } from '@/components/ui/grid-beams'

export function Example() {
  return (
    <GridBeams className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-semibold">Grid Beams</h2>
    </GridBeams>
  )
}`,
  related: ['blueprint-grid', 'circuit-traces', 'dot-grid'],
}
