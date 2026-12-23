import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineLift: ComponentMeta = {
  name: 'line-lift',
  title: 'Line Lift',
  description: 'A lift beside four landings. The car travels to the floor under the pointer.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['elevator', 'floors', 'levels', 'isometric building', 'onboarding steps', 'progress metaphor'],
  about: {
    use: 'Good for anything with a few ordered levels, such as subscription tiers, stages of an onboarding flow or floors in a building-management product. Four landings are drawn and the count is fixed, so it cannot mirror your own step list. Line Index is the figure to use when items need links.',
    how: 'Landings are chosen from their fixed positions, then the car travels there, moving faster the further it has to go. The drawing is SVG with a small status readout naming the floor, and it rests once the car arrives. Idle visitors see it ride on its own. Under reduced motion it appears at the chosen floor directly.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-lift.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Speed'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineLift } from '@/components/ui/line-lift'

export function Example() {
  return <LineLift className="max-w-xl" />
}`,
  related: ['line-rack'],
}
