import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineDominoes: ComponentMeta = {
  name: 'line-dominoes',
  title: 'Line Dominoes',
  description: 'A row of dominoes that tips from the one under the pointer and runs on down the line.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['chain reaction', 'domino effect', 'cascade', 'cause and effect', 'isometric animation', 'workflow graphic'],
  about: {
    use: 'Use it beside an argument about knock-on effects: an automation that triggers further steps, a failed dependency in an incident tool, compounding habits in a finance app. Because the fall is one-directional and playful, it is a poor way to show a process with branches or states a reader must follow.',
    how: 'Pointing at a domino tips it and every one after it, each timed tween starting a little later than the last, while those before stand up again. It comes with the line-figure and iso helpers only. The loop idles when the row is still. Fingers and arrow keys work, a tour plays until you interact, and reduced motion changes poses instantly.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-dominoes.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Delay between tiles'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineDominoes } from '@/components/ui/line-dominoes'

export function Example() {
  return <LineDominoes className="max-w-xl" />
}`,
  related: ['line-rack'],
}
