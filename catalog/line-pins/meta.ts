import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const linePins: ComponentMeta = {
  name: 'line-pins',
  title: 'Line Pins',
  description: 'A board of pins that rise under the pointer and sink slowly back, leaving its trail.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['pin art', 'pointer trail', 'dot matrix', 'height field', 'interactive grid', 'isometric pins'],
  about: {
    use: 'Makes a memorable empty state or a playful footer panel where visitors can draw with the pointer and watch the trace fade. It suits touch-screen kiosks too. With nothing to read in it, do not place it where it competes with a form; Line Blinds is a quieter surface.',
    how: 'A grid of SVG pins rises where the pointer passes and each sinks back at its own pace, the fade speed set by intensity. Rendering stops when the last pin is down. It draws with plain paths, no canvas. A scripted pointer tours it when idle, and reduced motion keeps only the pins currently under the pointer raised.',
  },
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
