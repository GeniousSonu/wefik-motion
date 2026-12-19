import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineGears: ComponentMeta = {
  name: 'line-gears',
  title: 'Line Gears',
  description: 'Three meshing gears. Moving across turns the big one, and it drives the others.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-gears.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Gearing'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineGears } from '@/components/ui/line-gears'

export function Example() {
  return <LineGears className="max-w-xl" />
}`,
  related: ['line-rack'],
}
