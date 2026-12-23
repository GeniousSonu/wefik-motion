import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineDrawers: ComponentMeta = {
  name: 'line-drawers',
  title: 'Line Drawers',
  description: 'A chest of drawers. The one under the pointer slides out and shows its folders.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['filing cabinet', 'drawer animation', 'archive', 'storage illustration', 'folders', 'knowledge base'],
  about: {
    use: 'A fitting picture for document storage, note-taking and knowledge-base products, or a section about keeping records organised. One drawer opens at a time and shows its folders. It holds no links; where each choice should lead somewhere, Line Index pairs a similar drawer drawing with real navigation.',
    how: 'The drawer nearest the pointer slides out on a spring, chosen by where its closed front sits so it cannot slip away while moving. Everything is SVG from the iso helper, idle when settled. It opens drawers by itself until someone takes over; taps and arrow keys work, and reduced motion opens them at once.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-drawers.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Pull'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineDrawers } from '@/components/ui/line-drawers'

export function Example() {
  return <LineDrawers className="max-w-xl" />
}`,
  related: ['line-rack'],
}
