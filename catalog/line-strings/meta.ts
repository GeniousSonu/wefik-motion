import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineStrings: ComponentMeta = {
  name: 'line-strings',
  title: 'Line Strings',
  description: 'Seven strings over two bridges. Cross one and it rings until it dies away.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-strings.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Sustain'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineStrings } from '@/components/ui/line-strings'

export function Example() {
  return <LineStrings className="max-w-xl" />
}`,
  related: ['line-rack'],
}
