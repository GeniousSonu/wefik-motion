import type { ComponentMeta } from '../types'

export const starField: ComponentMeta = {
  name: 'star-field',
  title: 'Star Field',
  description: 'Depth-layered stars drift through space. Hover to trigger warp speed  -  stars stretch into streaks.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['stars', 'space', 'warp', 'parallax', 'depth', 'background', 'canvas'],
  about: {
    use: 'Best behind product announcements, launch pages, and tech or gaming products that want a dramatic, expansive feel. The warp effect is a memorable moment on hover. Avoid it in daytime or warm-toned interfaces  -  the deep-space palette clashes with earthy or pastel colour schemes.',
    how: 'Stars are plain Canvas 2D circles projected from 3D coordinates onto a 2D screen. Each frame the z-axis advances, shrinking the apparent depth. At warp speed the previous position is remembered and a line is drawn to the new position, giving the classic streak effect. The loop pauses when the element is off screen.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/ui/star-field.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the star field.' },
    { name: 'count', type: 'number', default: '200', description: 'Number of stars.' },
    { name: 'color', type: 'string', description: 'Star colour. White when left out.' },
    { name: 'background', type: 'string', description: 'Background colour. Black when left out.' },
    { name: 'warpOnHover', type: 'boolean', default: 'true', description: 'Enable warp-speed effect on hover.' },
    { name: 'warp', type: 'boolean', default: 'false', description: 'Always use warp speed.' },
    { name: 'speed', type: 'number', default: '1', description: 'Base movement speed.' },
  ],
  controls: [
    { type: 'range', prop: 'count', label: 'Star count', min: 20, max: 500, step: 10, default: 200 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.1, max: 5, step: 0.1, default: 1 },
    { type: 'boolean', prop: 'warpOnHover', label: 'Warp on hover', default: true },
    { type: 'boolean', prop: 'warp', label: 'Always warp', default: false },
    { type: 'color', prop: 'color', label: 'Star colour', default: '' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Dense', values: { count: 400, speed: 0.6 } },
    { name: 'Warp drive', values: { warp: true, speed: 2, count: 300 } },
    { name: 'Sparse', values: { count: 60, speed: 0.4 } },
  ],
  snippet: { children: '<h2>Your headline</h2>' },
  usage: `import { StarField } from '@/components/ui/star-field'

export function Example() {
  return (
    <StarField className="grid min-h-80 place-items-center rounded-2xl" warpOnHover>
      <h2 className="text-3xl font-bold text-white">Launch day</h2>
    </StarField>
  )
}`,
  related: ['soft-gradient', 'meteor-lines', 'conic-beam'],
}
