import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineDominoes: ComponentMeta = {
  name: 'line-dominoes',
  title: 'Line Dominoes',
  description: 'A row of dominoes that tips from the one under the pointer and runs on down the line.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-dominoes.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Delay between tiles'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineDominoes } from '@/components/ui/line-dominoes'

export function Example() {
  return <LineDominoes className="max-w-xl" />
}`,
  related: ['line-rack'],
}
