import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineConveyor: ComponentMeta = {
  name: 'line-conveyor',
  title: 'Line Conveyor',
  description: 'Crates riding a belt that never stops. Point at it and time slows so you can look.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['conveyor belt', 'crates', 'pipeline illustration', 'logistics', 'ci cd', 'slow motion hover'],
  about: {
    use: 'Evokes steady throughput, which suits shipping, fulfilment and warehouse software, or a build pipeline on a DevOps page. The crates are identical and unlabelled, so it illustrates the idea without reporting anything. If you want something that stays still until touched, most other line figures, such as Line Lift, do that.',
    how: 'Unlike its siblings it never stops by itself: SVG crates and slats are redrawn every frame, even after scrolling out of view, although browsers halt hidden tabs. Hovering or holding a finger on it eases the belt to a crawl and lights the crate in that bay. Reduced motion freezes the belt entirely while pointing still highlights.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-conveyor.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Belt speed'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineConveyor } from '@/components/ui/line-conveyor'

export function Example() {
  return <LineConveyor className="max-w-xl" />
}`,
  related: ['line-rack'],
}
