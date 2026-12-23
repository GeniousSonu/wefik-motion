import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineStrings: ComponentMeta = {
  name: 'line-strings',
  title: 'Line Strings',
  description: 'Seven strings over two bridges. Cross one and it rings until it dies away.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['strings', 'pluck interaction', 'harp', 'guitar', 'vibration', 'music illustration'],
  about: {
    use: 'Invites people to strum, so it earns its place on music education sites, instrument shops or a playful section divider in a portfolio. It is silent, and adding sound means editing the installed source. For another audio-themed figure with a calmer motion, see Line Faders.',
    how: 'Crossing one of seven strings sets an amplitude that decays exponentially, drawn as a vibrating SVG path over two bridges; several can ring together, and frames stop when they are quiet. Works with mouse, finger or arrow keys, and plucks by itself while idle. With reduced motion a string is highlighted but does not vibrate.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-strings.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Sustain'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineStrings } from '@/components/ui/line-strings'

export function Example() {
  return <LineStrings className="max-w-xl" />
}`,
  related: ['line-rack'],
}
