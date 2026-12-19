import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineBook: ComponentMeta = {
  name: 'line-book',
  title: 'Line Book',
  description: 'An open book. Move across it and the pages leaf over one after another.',
  category: 'line-animation',
  addedIn: '0.3.0',
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-book.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Delay between pages'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineBook } from '@/components/ui/line-book'

export function Example() {
  return <LineBook className="max-w-xl" />
}`,
  related: ['line-rack'],
}
