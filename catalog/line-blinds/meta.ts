import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineBlinds: ComponentMeta = {
  name: 'line-blinds',
  title: 'Line Blinds',
  description: 'A venetian blind whose slats open around the pointer.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-blinds.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Reach, in slats'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineBlinds } from '@/components/ui/line-blinds'

export function Example() {
  return <LineBlinds className="max-w-xl" />
}`,
  related: ['line-rack'],
}
