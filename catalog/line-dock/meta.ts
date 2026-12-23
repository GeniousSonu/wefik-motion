import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineDock: ComponentMeta = {
  name: 'line-dock',
  title: 'Line Dock',
  description: 'A dock of app blocks that swell and rise as the pointer passes.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['dock illustration', 'magnify effect', 'app blocks', 'isometric icons', 'desktop metaphor', 'hover swell'],
  about: {
    use: 'Illustrates an app suite or a launcher on a marketing page: several products in one family, or a desktop utility that organises programs. The blocks are decorative and cannot be clicked. When you need a working dock with icons, links and badges, Glass Dock is the component to install.',
    how: 'Block size and height come from each one\'s distance to the pointer\'s position along the row, smoothed by springs and drawn as isometric SVG prisms. No npm packages are involved. The row animates itself until hovered or touched, responds to arrow keys, then sleeps when still; reduced motion removes both the tour and the easing.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-dock.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Magnification'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineDock } from '@/components/ui/line-dock'

export function Example() {
  return <LineDock className="max-w-xl" />
}`,
  related: ['line-rack'],
}
