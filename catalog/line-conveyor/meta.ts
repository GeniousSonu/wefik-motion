import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineConveyor: ComponentMeta = {
  name: 'line-conveyor',
  title: 'Line Conveyor',
  description: 'Crates riding a belt that never stops. Point at it and time slows so you can look.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-conveyor.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Belt speed'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineConveyor } from '@/components/ui/line-conveyor'

export function Example() {
  return <LineConveyor className="max-w-xl" />
}`,
  related: ['line-rack'],
}
