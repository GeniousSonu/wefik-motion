import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineBalance: ComponentMeta = {
  name: 'line-balance',
  title: 'Line Balance',
  description: 'A balance scale. A weight slides along the beam under the pointer and it tips.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-balance.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Tilt'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineBalance } from '@/components/ui/line-balance'

export function Example() {
  return <LineBalance className="max-w-xl" />
}`,
  related: ['line-rack'],
}
