import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineLayers: ComponentMeta = {
  name: 'line-layers',
  title: 'Line Layers',
  description: 'A screen taken apart into four layers. Across opens the stack, up and down picks a layer.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-layers.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Spread'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineLayers } from '@/components/ui/line-layers'

export function Example() {
  return <LineLayers className="max-w-xl" />
}`,
  related: ['line-rack'],
}
