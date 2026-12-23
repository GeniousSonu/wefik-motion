import type { ComponentMeta } from '../types'

export const waveLayers: ComponentMeta = {
  name: 'wave-layers',
  title: 'Wave Layers',
  description: 'Waves in layers along one edge of a section, each moving at its own pace.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['wave', 'ocean', 'svg', 'section', 'divider', 'layers', 'background'],
  about: {
    use: 'At the foot of a hero, to let it run into the next section, or behind a calm panel. Match the front wave to the colour of the section that follows and the edge between them disappears. Two or three layers are enough; more turn into stripes.',
    how: 'Every wave is one SVG shape drawn over two full periods and moved by exactly half its width, so the end of the loop is the same picture as its start. Neighbouring layers move in opposite directions at different speeds. Only a transform is animated, and no script runs. With reduced motion the water is still.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/wave-layers.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'What stands in front.' },
    { name: 'colors', type: 'string[]', default: "['#7dd3fc', '#38bdf8', '#0284c7']", description: 'One colour for each wave, from the back to the front.' },
    { name: 'background', type: 'string', description: 'Colour behind the waves.' },
    { name: 'speed', type: 'number', default: "14", description: 'Seconds for the front wave to pass. The ones behind are slower.' },
    { name: 'amplitude', type: 'number', default: "0.6", description: 'Height of the waves, from 0 (flat) to 1.' },
    { name: 'height', type: 'number', default: "40", description: 'How much of the box they fill, in percent.' },
    { name: 'flip', type: 'boolean', default: "false", description: 'Hang them from the top.' },
  ],
  controls: [
    { type: 'range', prop: 'speed', label: 'Time to pass (s)', min: 4, max: 40, step: 1, default: 14 },
    { type: 'range', prop: 'amplitude', label: 'Swell', min: 0, max: 1, step: 0.05, default: 0.6 },
    { type: 'range', prop: 'height', label: 'Height (%)', min: 15, max: 90, step: 5, default: 40 },
    { type: 'boolean', prop: 'flip', label: 'From the top', default: false },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Sea', values: {} },
    { name: 'Dunes', values: { colors: ['#fde68a', '#f59e0b', '#b45309'], background: '#fffbeb', speed: 40, amplitude: 0.8 } },
    { name: 'Hills', values: { colors: ['#86efac', '#22c55e', '#166534'], background: '#f0fdf4', speed: 32, height: 55 } },
  ],
  snippet: { children: '<p>Section content</p>' },
  usage: `import { WaveLayers } from '@/components/ui/wave-layers'

export function Example() {
  return (
    <WaveLayers className="grid min-h-80 place-items-center rounded-2xl" background="#eff6ff">
      <p className="text-blue-900 font-semibold">Ride the wave</p>
    </WaveLayers>
  )
}`,
  related: ['soft-gradient', 'retro-floor', 'conic-beam'],
}
