import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineFaders: ComponentMeta = {
  name: 'line-faders',
  title: 'Line Faders',
  description: 'A mixing desk whose faders follow the pointer and pull their neighbours along.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-faders.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Spread to neighbours'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineFaders } from '@/components/ui/line-faders'

export function Example() {
  return <LineFaders className="max-w-xl" />
}`,
  related: ['line-rack'],
}
