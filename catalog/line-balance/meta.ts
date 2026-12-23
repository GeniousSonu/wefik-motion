import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineBalance: ComponentMeta = {
  name: 'line-balance',
  title: 'Line Balance',
  description: 'A balance scale. A weight slides along the beam under the pointer and it tips.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['scales', 'balance beam', 'comparison', 'weighing', 'pricing trade off', 'justice illustration'],
  about: {
    use: 'Pairs well with copy that weighs one thing against another: a comparison page, a legal service, a section on cost versus speed. It shows no values of yours, only a beam responding to the pointer, so put the real comparison in a table next to it.',
    how: 'A weight slides along the beam to wherever you point and the pans tip in answer, with intensity setting how sensitive the response is. Spring motion, SVG drawing, a loop that stops at equilibrium. The status text reports the position. It moves unprompted until approached, supports dragging and arrows, and settles instantly for reduced motion.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-balance.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Tilt'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineBalance } from '@/components/ui/line-balance'

export function Example() {
  return <LineBalance className="max-w-xl" />
}`,
  related: ['line-rack'],
}
