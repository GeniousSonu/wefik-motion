import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineLift: ComponentMeta = {
  name: 'line-lift',
  title: 'Line Lift',
  description: 'A lift beside four landings. The car travels to the floor under the pointer.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-lift.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Speed'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineLift } from '@/components/ui/line-lift'

export function Example() {
  return <LineLift className="max-w-xl" />
}`,
  related: ['line-rack'],
}
