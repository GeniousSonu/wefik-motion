import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineKeys: ComponentMeta = {
  name: 'line-keys',
  title: 'Line Keys',
  description: 'A board of square keys that sink around the pointer, less the farther away they are.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['keyboard illustration', 'ripple grid', 'isometric keys', 'hover wave', 'line art', 'developer graphic'],
  about: {
    use: 'A natural companion to text about shortcuts, command palettes, typing tools or developer experience. Place it in a feature row where a screenshot would be too literal. It is a picture that reacts, not an input, and cannot type anything; for a pressable key in your interface, use 3D Push Button.',
    how: 'Each square key is an SVG prism on a spring, pushed down by an amount that falls off with distance from the pointer. It installs with the line-figure and iso helpers and no packages. A demo pointer wanders over it until you touch it, arrow keys work too, and with reduced motion the keys change height without animating.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-keys.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Reach, in keys'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineKeys } from '@/components/ui/line-keys'

export function Example() {
  return <LineKeys className="max-w-xl" />
}`,
  related: ['line-rack'],
}
