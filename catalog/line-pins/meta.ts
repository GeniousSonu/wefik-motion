import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const linePins: ComponentMeta = {
  name: 'line-pins',
  title: 'Line Pins',
  description: 'A board of pins that rise under the pointer and sink slowly back, leaving its trail.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-pins.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Trail length'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LinePins } from '@/components/ui/line-pins'

export function Example() {
  return <LinePins className="max-w-xl" />
}`,
  related: ['line-rack'],
}
