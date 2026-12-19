import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineDrawers: ComponentMeta = {
  name: 'line-drawers',
  title: 'Line Drawers',
  description: 'A chest of drawers. The one under the pointer slides out and shows its folders.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-drawers.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Pull'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineDrawers } from '@/components/ui/line-drawers'

export function Example() {
  return <LineDrawers className="max-w-xl" />
}`,
  related: ['line-rack'],
}
