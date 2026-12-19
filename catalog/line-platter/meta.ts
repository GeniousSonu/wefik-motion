import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const linePlatter: ComponentMeta = {
  name: 'line-platter',
  title: 'Line Platter',
  description: 'A turntable you flick round. Friction slows it until it clicks into a notch.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-platter.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Glide'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LinePlatter } from '@/components/ui/line-platter'

export function Example() {
  return <LinePlatter className="max-w-xl" />
}`,
  related: ['line-rack'],
}
