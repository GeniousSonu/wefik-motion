import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineKeys: ComponentMeta = {
  name: 'line-keys',
  title: 'Line Keys',
  description: 'A board of square keys that sink around the pointer, less the farther away they are.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-keys.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Reach, in keys'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineKeys } from '@/components/ui/line-keys'

export function Example() {
  return <LineKeys className="max-w-xl" />
}`,
  related: ['line-rack'],
}
