import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const linePlatter: ComponentMeta = {
  name: 'line-platter',
  title: 'Line Platter',
  description: 'A turntable you flick round. Friction slows it until it clicks into a notch.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['turntable', 'vinyl record', 'spin interaction', 'audio illustration', 'flick', 'isometric svg'],
  about: {
    use: 'For music, podcast and audio products: a landing page for a mixing app, an empty state in a playlist screen, the about page of a record label. Visitors enjoy giving it a shove. It plays no sound and reports only a notch number on screen, so real playback controls have to come from elsewhere.',
    how: 'Horizontal pointer travel adds angular speed, friction decays it, and a spring settles the platter onto the nearest notch, all redrawn as SVG paths until it stops. A finger flicks it as a mouse does. Arrow keys nudge it from preset points, and an automatic tour turns it when idle. Under reduced motion it advances one notch without spinning.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-platter.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Glide'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LinePlatter } from '@/components/ui/line-platter'

export function Example() {
  return <LinePlatter className="max-w-xl" />
}`,
  related: ['line-rack'],
}
