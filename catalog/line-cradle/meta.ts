import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineCradle: ComponentMeta = {
  name: 'line-cradle',
  title: 'Line Cradle',
  description: 'A Newton’s cradle. Draw an end ball back, let go, and it swings until it dies down.',
  category: 'line-animation',
  addedIn: '0.3.0',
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
