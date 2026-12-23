import type { ComponentMeta } from '../types'

export const meteorLines: ComponentMeta = {
  name: 'meteor-lines',
  title: 'Meteor Lines',
  description: 'Thin streaks fall across the background like a meteor shower. Pure CSS  -  no canvas.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['meteor', 'rain', 'streaks', 'lines', 'diagonal', 'background', 'css', 'animation'],
  about: {
    use: 'Works well on dark hero sections, launch countdowns, gaming interfaces, and anywhere you want a sense of velocity and drama without an interactive canvas. Keep the content short  -  long text fights the visual. Skip it on light-mode pages unless you set a dark background explicitly.',
    how: 'The streaks lie on one large sheet that is turned to the direction you choose, so each of them only has to slide along its own line. That movement is a CSS transform, which the browser can run without repainting. Their places and timing come from their number in the row, so the server and the browser agree. With reduced motion a few faint streaks stand still.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/meteor-lines.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'What stands in front.' },
    { name: 'count', type: 'number', default: '18', description: 'How many there are. Only some are in view at a time.' },
    { name: 'color', type: 'string', description: 'Colour of the streaks.' },
    { name: 'background', type: 'string', description: 'Colour of the sky.' },
    { name: 'angle', type: 'number', default: '125', description: 'Which way they fly, in degrees. 90 is straight down.' },
    { name: 'speed', type: 'number', default: '1', description: 'Pace, where 1 is normal.' },
    { name: 'length', type: 'number', default: '180', description: 'Length of the longest streak in pixels.' },
  ],
  controls: [
    { type: 'range', prop: 'count', label: 'Count', min: 2, max: 50, step: 1, default: 18 },
    { type: 'range', prop: 'angle', label: 'Direction (°)', min: 0, max: 355, step: 5, default: 125 },
    { type: 'range', prop: 'speed', label: 'Pace', min: 0.2, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'length', label: 'Length (px)', min: 40, max: 400, step: 10, default: 180 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'color', prop: 'background', label: 'Sky', default: '' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Sparse', values: { count: 6, length: 280 } },
    { name: 'Dense', values: { count: 35, length: 100 } },
    { name: 'Horizontal', values: { angle: 0, count: 20, length: 200 } },
  ],
  snippet: { children: '<h2>Your content</h2>' },
  usage: `import { MeteorLines } from '@/components/ui/meteor-lines'

export function Example() {
  return (
    <MeteorLines className="grid min-h-80 place-items-center rounded-2xl" background="#050505" color="white">
      <h2 className="text-3xl font-bold text-white">Launch incoming</h2>
    </MeteorLines>
  )
}`,
  related: ['star-field', 'snow-drift', 'conic-beam'],
}
