import type { ComponentMeta } from '../types'

export const bubbleRise: ComponentMeta = {
  name: 'bubble-rise',
  title: 'Bubble Rise',
  description: 'Soft bubbles or bokeh blobs that drift upward with a gentle wobble. Canvas 2D.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['bubbles', 'bokeh', 'rise', 'float', 'canvas', 'ambient', 'background', 'underwater'],
  about: {
    use: 'Works well on wellness, spa, beverage, and deep-sea themes. The `bokeh` mode produces large, nearly transparent blobs that look like a camera out-of-focus blur  -  good as a subtle depth layer behind strong hero type. The default mode renders crisp circle rings with a specular glint for an underwater or champagne look.',
    how: 'Each bubble is a canvas circle or radial-gradient disc. The raf loop moves them upward and adds a sine-based horizontal wobble. Bubbles wrap vertically so the canvas always looks full. The loop is paused off screen via `useOnScreen` and skipped when `prefers-reduced-motion` is on.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-raf-loop', 'use-on-screen', 'use-motion-safe'],
  files: [{ path: 'registry/ui/bubble-rise.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the bubbles.' },
    { name: 'count', type: 'number', default: '30', description: 'Number of bubbles.' },
    { name: 'color', type: 'string', description: 'Bubble colour.' },
    { name: 'background', type: 'string', description: 'Background colour.' },
    { name: 'bokeh', type: 'boolean', default: 'false', description: 'Render soft bokeh blobs instead of defined circles.' },
    { name: 'speed', type: 'number', default: '40', description: 'Rise speed in pixels per second.' },
  ],
  controls: [
    { type: 'range', prop: 'count', label: 'Count', min: 5, max: 80, step: 5, default: 30 },
    { type: 'range', prop: 'speed', label: 'Speed (px/s)', min: 5, max: 150, step: 5, default: 40 },
    { type: 'boolean', prop: 'bokeh', label: 'Bokeh mode', default: false },
    { type: 'color', prop: 'color', label: 'Bubble colour', default: '#7dd3fc' },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
  ],
  presets: [
    { name: 'Bubbles', values: {} },
    { name: 'Bokeh', values: { bokeh: true, count: 20, color: '#67e8f9', background: '#1e1b4b' } },
    { name: 'Champagne', values: { count: 60, speed: 70, color: '#fde68a', background: '#292524' } },
    { name: 'Deep sea', values: { background: '#012744', color: '#38bdf8', count: 25 } },
  ],
  snippet: { children: '<p>Your content</p>' },
  usage: `import { BubbleRise } from '@/components/ui/bubble-rise'

export function Example() {
  return (
    <BubbleRise background="#012744" className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-bold text-white">Surface tension</h2>
    </BubbleRise>
  )
}`,
  related: ['snow-drift', 'rain-glass', 'star-field'],
}
