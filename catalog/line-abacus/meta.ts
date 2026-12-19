import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineAbacus: ComponentMeta = {
  name: 'line-abacus',
  title: 'Line Abacus',
  description: 'An abacus laid flat. The pointer picks a row and counts that many beads across.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-abacus.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Delay between beads'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineAbacus } from '@/components/ui/line-abacus'

export function Example() {
  return <LineAbacus className="max-w-xl" />
}`,
  related: ['line-rack'],
}
