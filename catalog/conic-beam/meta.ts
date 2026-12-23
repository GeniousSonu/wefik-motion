import type { ComponentMeta } from '../types'

export const conicBeam: ComponentMeta = {
  name: 'conic-beam',
  title: 'Conic Beam',
  description: 'A stage lamp that swings slowly from side to side and lights what stands under it.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['spotlight', 'beam', 'conic', 'light', 'lamp', 'rotation', 'background', 'css'],
  about: {
    use: 'Behind a product, a name or an announcement, where a little theatre is welcome. Keep what stands in the light short and high in contrast, since the brightness behind it changes. On a page of dense text it would only be in the way.',
    how: 'The beam is one conic gradient on a large square with the lamp at its middle. Only the rotation of that square is animated, so the browser can do it without repainting. A soft glow marks the lamp itself. No script runs, and with reduced motion the light hangs still.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/conic-beam.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'What stands in front.' },
    { name: 'color', type: 'string', default: "'#fbbf24'", description: 'Colour of the light.' },
    { name: 'background', type: 'string', default: "'#0a0a0a'", description: 'Colour of the dark around it.' },
    { name: 'angle', type: 'number', default: "40", description: 'How wide the beam opens, in degrees.' },
    { name: 'sweep', type: 'number', default: "18", description: 'How far it swings to each side, in degrees. 0 keeps it still.' },
    { name: 'speed', type: 'number', default: "8", description: 'Seconds from one side to the other.' },
    { name: 'intensity', type: 'number', default: "0.4", description: 'How bright it is, from 0 to 1.' },
    { name: 'origin', type: "'top' | 'top-left' | 'top-right'", default: "'top'", description: 'Where the lamp hangs.' },
  ],
  controls: [
    { type: 'color', prop: 'color', label: 'Light', default: '#fbbf24' },
    { type: 'color', prop: 'background', label: 'Dark', default: '#0a0a0a' },
    { type: 'range', prop: 'angle', label: 'Width (°)', min: 10, max: 100, step: 5, default: 40 },
    { type: 'range', prop: 'sweep', label: 'Swing (°)', min: 0, max: 45, step: 1, default: 18 },
    { type: 'range', prop: 'speed', label: 'Swing time (s)', min: 2, max: 20, step: 1, default: 8 },
    { type: 'range', prop: 'intensity', label: 'Brightness', min: 0.1, max: 1, step: 0.05, default: 0.4 },
    { type: 'select', prop: 'origin', label: 'Lamp', options: ['top', 'top-left', 'top-right'], default: 'top' },
  ],
  presets: [
    { name: 'Stage lamp', values: {} },
    { name: 'Follow spot', values: { color: '#fff7ed', angle: 20, sweep: 28, speed: 6, intensity: 0.6 } },
    { name: 'Moonlight', values: { color: '#7dd3fc', background: '#06101c', angle: 60, sweep: 8, speed: 14, origin: 'top-right' } },
  ],
  snippet: { children: '<h2>Your headline</h2>' },
  usage: `import { ConicBeam } from '@/components/ui/conic-beam'

export function Example() {
  return (
    <ConicBeam className="grid min-h-80 place-items-center rounded-2xl" background="#0a0a0a">
      <h2 className="text-3xl font-bold text-white">In the spotlight</h2>
    </ConicBeam>
  )
}`,
  related: ['soft-gradient', 'star-field', 'retro-floor'],
}
