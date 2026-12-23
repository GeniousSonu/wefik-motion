import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineGears: ComponentMeta = {
  name: 'line-gears',
  title: 'Line Gears',
  description: 'Three meshing gears. Moving across turns the big one, and it drives the others.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['cogwheels', 'gear animation', 'settings illustration', 'machinery', 'integration graphic', 'engineering'],
  about: {
    use: 'The familiar sign for configuration and things working together: an integrations page, an automation feature, a maintenance notice. Because every visitor reads gears as settings, it can mislead if it sits near a control that is not one. Line Conveyor suggests ongoing processing more clearly.',
    how: 'Three toothed wheels mesh with correct relative ratios: the pointer\'s horizontal offset turns the large one and the others are derived from it, smoothed by a spring and drawn in SVG. A degree readout follows. It rotates by itself until touched, sleeps when still, and under reduced motion jumps to the new angle.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-gears.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Gearing'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineGears } from '@/components/ui/line-gears'

export function Example() {
  return <LineGears className="max-w-xl" />
}`,
  related: ['line-rack'],
}
