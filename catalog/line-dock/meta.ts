import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineDock: ComponentMeta = {
  name: 'line-dock',
  title: 'Line Dock',
  description: 'A dock of app blocks that swell and rise as the pointer passes.',
  category: 'line-animation',
  addedIn: '0.3.0',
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
