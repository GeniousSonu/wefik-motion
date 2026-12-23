import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineLayers: ComponentMeta = {
  name: 'line-layers',
  title: 'Line Layers',
  description: 'A screen taken apart into four layers. Across opens the stack, up and down picks a layer.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['exploded view', 'layer stack', 'ui anatomy', 'architecture diagram', 'isometric screen', '3d stack'],
  about: {
    use: 'Explains that something is built in levels: interface, logic and storage on a developer platform, or the parts of a design system. The layers carry abstract marks and no labels, so your heading and text must name them. For a set of equal, separate items choose Line Rack or Line Drawers instead.',
    how: 'Across the figure the pointer sets how far apart four SVG slabs sit; up and down selects one, which is stroked in the accent. Springs do the moving and the loop rests once they are still. Untouched, it demonstrates itself. Touch dragging and arrow keys are supported, and reduced motion jumps between positions with no tour.',
  },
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
