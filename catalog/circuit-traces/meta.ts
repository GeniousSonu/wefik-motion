import type { ComponentMeta } from '../types'

export const circuitTraces: ComponentMeta = {
  name: 'circuit-traces',
  title: 'Circuit Traces',
  description: 'A circuit board drawn in lines, with pulses of light running along its traces.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['circuit', 'pcb', 'electronics', 'tech', 'traces', 'pulse', 'background', 'svg'],
  about: {
    use: 'Works well on hardware, semiconductor, robotics, and deep-tech product pages. The seeded board layout is unique but stable across server and client renders. Keep the content simple and high-contrast  -  the board is detailed and busy enough on its own.',
    how: 'The board is laid out by walking from free point to free point on a grid, mostly straight on and with bends of 45 degrees, and never crossing a trace that is already there. The walk uses whole numbers only, so the server and the browser draw the same board. Pulses are short dashes that CSS moves along every third trace. No script runs once it is drawn, and with reduced motion the pulses stand still.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/circuit-traces.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'What stands in front.' },
    { name: 'background', type: 'string', description: 'Colour of the board.' },
    { name: 'lineColor', type: 'string', description: 'Colour of the traces and pads.' },
    { name: 'pulseColor', type: 'string', description: 'Colour of the pulses.' },
    { name: 'grid', type: 'number', default: '26', description: 'Pixels between two neighbouring traces.' },
    { name: 'speed', type: 'number', default: '1', description: 'Pace of the pulses, where 1 is normal.' },
    { name: 'seed', type: 'number', default: '7', description: 'Another number lays out another board.' },
  ],
  controls: [
    { type: 'range', prop: 'grid', label: 'Distance (px)', min: 16, max: 48, step: 2, default: 26 },
    { type: 'range', prop: 'speed', label: 'Pace', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'seed', label: 'Board', min: 1, max: 40, step: 1, default: 7 },
    { type: 'color', prop: 'lineColor', label: 'Traces', default: '' },
    { type: 'color', prop: 'pulseColor', label: 'Pulses', default: '' },
    { type: 'color', prop: 'background', label: 'Board colour', default: '' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Green board', values: { background: '#001a0a', lineColor: '#1a5c2a', pulseColor: '#22c55e' } },
    { name: 'Warm copper', values: { background: '#1a0a00', lineColor: '#5c2a00', pulseColor: '#f97316' } },
    { name: 'Fine trace', values: { grid: 18, speed: 1.5 } },
  ],
  snippet: { children: '<h2>Your headline</h2>' },
  usage: `import { CircuitTraces } from '@/components/ui/circuit-traces'

export function Example() {
  return (
    <CircuitTraces className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-bold text-white">On the board</h2>
    </CircuitTraces>
  )
}`,
  related: ['blueprint-grid', 'grid-beams', 'dot-grid'],
}
