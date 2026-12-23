import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineAbacus: ComponentMeta = {
  name: 'line-abacus',
  title: 'Line Abacus',
  description: 'An abacus laid flat. The pointer picks a row and counts that many beads across.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['abacus', 'counting', 'beads', 'maths illustration', 'education', 'calculation graphic'],
  about: {
    use: 'Suits learning, accounting and analytics pages that want a warm nod to counting: a pricing calculator\'s introduction, a school maths product, a usage summary. Don\'t use it to display a real business figure, since the pointer sets the count; Animated Counter does that job properly.',
    how: 'The pointer picks a row and a number of beads, which slide across one after another with a delay set by intensity, using timed tweens on SVG shapes. Frames are requested only while beads are in motion. A short demonstration repeats until you step in, keyboard and touch both work, and reduced motion places beads immediately.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-abacus.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Delay between beads'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineAbacus } from '@/components/ui/line-abacus'

export function Example() {
  return <LineAbacus className="max-w-xl" />
}`,
  related: ['line-rack'],
}
