import type { ComponentMeta } from '../types'

export const rainGlass: ComponentMeta = {
  name: 'rain-glass',
  title: 'Rain Glass',
  description: 'Fine rain falls down the background with circular splashes at the base. Canvas 2D, no WebGL.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['rain', 'weather', 'glass', 'drops', 'splash', 'background', 'canvas'],
  about: {
    use: 'Works well on moody, atmospheric pages: music apps, editorial photography, writing tools, and any product that leans into texture and weather. Keep background copy minimal  -  the falling drops are the focus. Avoid it in bright, airy interfaces; the effect needs a dark surface to read clearly.',
    how: 'Drops are plain Canvas 2D lines drawn each frame with a slight trail effect from an alpha-composite clear pass. When a drop reaches the bottom, a splash circle expands and fades. The whole pool of drops is a plain array updated per frame. Motion is fully stopped under `prefers-reduced-motion`. The loop pauses when the element leaves the viewport.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/ui/rain-glass.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the rain.' },
    { name: 'rate', type: 'number', default: '40', description: 'Drops per second.' },
    { name: 'color', type: 'string', description: 'Colour of the drops and splashes.' },
    { name: 'background', type: 'string', description: 'Background colour. Dark navy by default.' },
    { name: 'angle', type: 'number', default: '10', description: 'Angle of fall in degrees from vertical.' },
    { name: 'length', type: 'number', default: '18', description: 'Drop length in pixels.' },
  ],
  controls: [
    { type: 'range', prop: 'rate', label: 'Rate (drops/s)', min: 5, max: 120, step: 5, default: 40 },
    { type: 'range', prop: 'angle', label: 'Angle (°)', min: -30, max: 30, step: 2, default: 10 },
    { type: 'range', prop: 'length', label: 'Drop length', min: 6, max: 60, step: 2, default: 18 },
    { type: 'color', prop: 'color', label: 'Drop colour', default: '' },
    { type: 'color', prop: 'background', label: 'Background', default: '#0a1628' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Heavy', values: { rate: 100, length: 24, angle: 15 } },
    { name: 'Light drizzle', values: { rate: 15, length: 10, angle: 5 } },
    { name: 'Warm rain', values: { color: 'rgba(255,200,120,0.5)', background: '#1a0a00' } },
  ],
  snippet: { children: '<h2>Your headline</h2>' },
  usage: `import { RainGlass } from '@/components/ui/rain-glass'

export function Example() {
  return (
    <RainGlass className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-bold text-white">Rainy days</h2>
    </RainGlass>
  )
}`,
  related: ['snow-drift', 'meteor-lines', 'soft-gradient'],
}
