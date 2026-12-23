import type { ComponentMeta } from '../types'

export const slimeMold: ComponentMeta = {
  name: 'slime-mold',
  title: 'Slime Mold',
  description: 'Thousands of tiny agents follow each other\'s trails and grow a living network of glowing veins that keeps rewiring itself. Your pointer feeds it or clears it, and a click scatters new growth.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['physarum simulation', 'generative', 'organic network', 'neural veins', 'agents', 'living background'],
  about: {
    use: 'Evokes growth and connection for biotech, networking and AI research pages, or an art piece that rewards lingering. It takes a moment to form its web, and no two areas look alike. It is among the more processor-hungry backgrounds, so for a marketing page on cheap phones use Mesh Gradient.',
    how: 'Thousands of agents on a coarse grid sense, turn and deposit a trail that diffuses and decays, computed on the CPU and scaled up on Canvas 2D. Your pointer feeds or clears the trail and a click or tap seeds growth. Larger resolution values are lighter. Paused off screen; reduced motion simulates ahead and shows a still.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/slime-mold.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the network.' },
    { name: 'background', type: 'string', default: "'#05060a'", description: 'Colour behind the network.' },
    { name: 'color', type: 'string', default: "'#14b8a6'", description: 'Colour of the faint trails.' },
    { name: 'accentColor', type: 'string', default: "'#fef08a'", description: 'Colour of the dense, bright trails.' },
    { name: 'agents', type: 'number', default: '4500', description: 'How many agents crawl about, up to 9000.' },
    { name: 'seed', type: "'scatter' | 'ring' | 'center'", default: "'scatter'", description: 'Where the agents start.' },
    { name: 'resolution', type: 'number', default: '3', description: 'Size of one cell of the trail map in pixels. Smaller is finer and heavier.' },
    { name: 'sensorAngle', type: 'number', default: '40', description: 'How far apart the left and right feelers sit, in degrees.' },
    { name: 'sensorDistance', type: 'number', default: '9', description: 'How far ahead the feelers reach, in cells.' },
    { name: 'turn', type: 'number', default: '22', description: 'How sharply an agent turns toward a stronger trail, in degrees.' },
    { name: 'moveSpeed', type: 'number', default: '1.1', description: 'Cells an agent moves each step.' },
    { name: 'decay', type: 'number', default: '0.06', description: 'How quickly trails fade, from 0 to 1.' },
    { name: 'diffuse', type: 'number', default: '0.5', description: 'How much trails spread into their neighbours, from 0 to 1.' },
    { name: 'intensity', type: 'number', default: '1', description: 'Brightness of the network.' },
    { name: 'pointer', type: "'attract' | 'repel' | 'none'", default: "'attract'", description: 'What the pointer does to the trails near it.' },
    { name: 'pointerRadius', type: 'number', default: '12', description: 'How far the pointer reaches, as a percent of the shorter side.' },
    { name: 'clickBurst', type: 'boolean', default: 'true', description: 'Scatter a handful of agents from the spot you click.' },
  ],
  controls: [
    { type: 'color', prop: 'background', label: 'Background', default: '#05060a' },
    { type: 'color', prop: 'color', label: 'Faint trails', default: '#14b8a6' },
    { type: 'color', prop: 'accentColor', label: 'Bright trails', default: '#fef08a' },
    { type: 'range', prop: 'agents', label: 'Agents', min: 500, max: 9000, step: 100, default: 4500 },
    { type: 'select', prop: 'seed', label: 'Start', options: ['scatter', 'ring', 'center'], default: 'scatter' },
    { type: 'range', prop: 'resolution', label: 'Cell size', min: 2, max: 6, step: 1, default: 3 },
    { type: 'range', prop: 'sensorAngle', label: 'Feeler angle', min: 10, max: 90, step: 1, default: 40 },
    { type: 'range', prop: 'sensorDistance', label: 'Feeler reach', min: 3, max: 25, step: 1, default: 9 },
    { type: 'range', prop: 'turn', label: 'Turn', min: 5, max: 60, step: 1, default: 22 },
    { type: 'range', prop: 'moveSpeed', label: 'Move speed', min: 0.3, max: 3, step: 0.05, default: 1.1 },
    { type: 'range', prop: 'decay', label: 'Fade', min: 0.01, max: 0.3, step: 0.01, default: 0.06 },
    { type: 'range', prop: 'diffuse', label: 'Spread', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'range', prop: 'intensity', label: 'Brightness', min: 0.3, max: 3, step: 0.05, default: 1 },
    { type: 'select', prop: 'pointer', label: 'Pointer', options: ['attract', 'repel', 'none'], default: 'attract' },
    { type: 'range', prop: 'pointerRadius', label: 'Pointer reach', min: 3, max: 30, step: 1, default: 12 },
    { type: 'boolean', prop: 'clickBurst', label: 'Click burst', default: true },
  ],
  presets: [
    { name: 'Mycelium', values: {} },
    { name: 'Web', values: { sensorAngle: 60, sensorDistance: 14, turn: 14, decay: 0.04, color: '#6366f1', accentColor: '#e0e7ff', background: '#05050d' } },
    { name: 'Coral', values: { seed: 'center', sensorAngle: 30, sensorDistance: 7, turn: 30, decay: 0.09, color: '#f43f5e', accentColor: '#fed7aa', background: '#0d0507', agents: 6000 } },
    { name: 'Ring bloom', values: { seed: 'ring', sensorAngle: 45, sensorDistance: 10, color: '#06b6d4', accentColor: '#ecfeff', background: '#030a0d' } },
    { name: 'Veins', values: { sensorAngle: 25, sensorDistance: 12, turn: 12, moveSpeed: 1.4, decay: 0.05, diffuse: 0.3, color: '#dc2626', accentColor: '#fecaca', background: '#0a0303' } },
    { name: 'Fuzz', values: { agents: 8000, sensorAngle: 70, turn: 40, decay: 0.12, diffuse: 0.8, color: '#a3e635', accentColor: '#ecfccb', background: '#060a03' } },
    { name: 'Fine', values: { resolution: 2, agents: 7500, moveSpeed: 0.8, sensorDistance: 12 } },
  ],
  snippet: { children: '<h1>Slime mold</h1>' },
  usage: `import { SlimeMold } from '@/components/ui/slime-mold'

export function Example() {
  return (
    <SlimeMold className="grid min-h-[30rem] place-items-center">
      <h1 className="text-5xl font-semibold text-white">Slime mold</h1>
    </SlimeMold>
  )
}`,
  related: ['flow-field', 'iron-filings'],
}
