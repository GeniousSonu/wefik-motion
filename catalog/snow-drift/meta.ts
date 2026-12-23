import type { ComponentMeta } from '../types'

export const snowDrift: ComponentMeta = {
  name: 'snow-drift',
  title: 'Snow Drift',
  description: 'Drifting snow, petals, or leaves with a wind effect that follows the pointer. Canvas 2D.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['snow', 'petals', 'leaves', 'drift', 'particles', 'canvas', 'pointer', 'background'],
  about: {
    use: 'Works well on seasonal landing pages, nature-themed sites, or any hero that benefits from gentle ambient motion. The three particle variants (snow, petals, leaves) make it adaptable from winter campaigns to spring and forest themes. The wind effect responds to pointer movement without setState  -  velocity is accumulated from mousemove deltas and decays over time.',
    how: 'Particles are initialised from a seeded hash function (no `Math.random` during render) so the initial layout is stable. Each frame the raf loop updates positions, adds pointer wind, and clears the canvas with `clearRect`. Particles wrap around all four edges. The loop is paused when the host leaves the viewport via `useOnScreen` and skipped entirely when `prefers-reduced-motion` is on. On touch it follows a finger drawn sideways, and swiping up or down scrolls the page as always.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-raf-loop', 'use-on-screen', 'use-motion-safe'],
  files: [{ path: 'registry/ui/snow-drift.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the drift.' },
    { name: 'variant', type: "'snow' | 'petals' | 'leaves'", default: "'snow'", description: 'Type of drifting particle.' },
    { name: 'count', type: 'number', default: '60', description: 'Number of particles.' },
    { name: 'color', type: 'string', description: 'Particle colour. Defaults per variant.' },
    { name: 'background', type: 'string', description: 'Background colour.' },
    { name: 'wind', type: 'number', default: '1', description: 'Wind strength from pointer, relative to 1.' },
    { name: 'speed', type: 'number', default: '50', description: 'Fall speed in pixels per second.' },
  ],
  controls: [
    { type: 'select', prop: 'variant', label: 'Variant', options: ['snow', 'petals', 'leaves'], default: 'snow' },
    { type: 'range', prop: 'count', label: 'Count', min: 10, max: 150, step: 5, default: 60 },
    { type: 'range', prop: 'speed', label: 'Speed (px/s)', min: 10, max: 200, step: 10, default: 50 },
    { type: 'range', prop: 'wind', label: 'Wind strength', min: 0, max: 5, step: 0.5, default: 1 },
    { type: 'color', prop: 'color', label: 'Particle colour', default: '' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Snow', values: {} },
    { name: 'Petals', values: { variant: 'petals', background: '#fff0f5', color: '#f9a8d4', count: 40, speed: 30 } },
    { name: 'Leaves', values: { variant: 'leaves', background: '#1a2e1a', color: '#86efac', count: 50, wind: 2 } },
    { name: 'Blizzard', values: { count: 120, speed: 150, wind: 3 } },
  ],
  snippet: { children: '<p>Your content</p>' },
  usage: `import { SnowDrift } from '@/components/ui/snow-drift'

export function Example() {
  return (
    <SnowDrift variant="snow" background="#0a1628" className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-bold text-white">Winter is here</h2>
    </SnowDrift>
  )
}`,
  related: ['star-field', 'meteor-lines', 'bubble-rise'],
}
