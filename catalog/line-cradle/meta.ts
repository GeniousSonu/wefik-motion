import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineCradle: ComponentMeta = {
  name: 'line-cradle',
  title: 'Line Cradle',
  description: 'A Newton’s cradle. Draw an end ball back, let go, and it swings until it dies down.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['newtons cradle', 'pendulum', 'physics animation', 'momentum', 'swinging balls', 'desk toy'],
  about: {
    use: 'An office-desk classic for a page about momentum, balance of actions or physics teaching, and a pleasant thing to fiddle with on a 404 screen. Do not treat it as a loading indicator, because it dies down and stops. Radar Loader or Ring Loader are built for waiting.',
    how: 'Draw an end ball aside with the pointer or a finger, release, and a damped swing passes from side to side, computed as a decaying sine and drawn in SVG. Intensity controls how quickly it fades. The loop ends with the motion. A tour pulls the balls when unattended; reduced motion lets you move a ball but never swings.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-cradle.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Damping'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineCradle } from '@/components/ui/line-cradle'

export function Example() {
  return <LineCradle className="max-w-xl" />
}`,
  related: ['line-rack'],
}
