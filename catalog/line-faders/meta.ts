import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineFaders: ComponentMeta = {
  name: 'line-faders',
  title: 'Line Faders',
  description: 'A mixing desk whose faders follow the pointer and pull their neighbours along.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['mixing desk', 'audio faders', 'equaliser', 'sound board', 'sliders illustration', 'studio'],
  about: {
    use: 'Sets the scene for audio, video and lighting tools, or any feature about fine-tuning many settings at once. Treat it strictly as page artwork: the faders store no values and fire no events. For controls people actually adjust, use Vertical Level or another range input.',
    how: 'Point anywhere on the desk and the nearest fader travels to that height while neighbours follow part of the way, the spread depending on intensity. Springs animate SVG knobs and the loop stops at rest. It plays a small routine when ignored, takes finger drags and arrow keys, and moves without easing under reduced motion.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-faders.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Spread to neighbours'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineFaders } from '@/components/ui/line-faders'

export function Example() {
  return <LineFaders className="max-w-xl" />
}`,
  related: ['line-rack'],
}
