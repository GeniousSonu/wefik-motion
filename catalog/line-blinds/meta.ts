import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineBlinds: ComponentMeta = {
  name: 'line-blinds',
  title: 'Line Blinds',
  description: 'A venetian blind whose slats open around the pointer.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['venetian blind', 'window slats', 'open close', 'privacy illustration', 'isometric blinds', 'reveal metaphor'],
  about: {
    use: 'Reach for it when talking about visibility and control: privacy settings, permissions, a focus mode, or daylight in a smart-home app. The slats hide nothing real behind them. To uncover actual written content or a picture on hover, Halftone Card or Image Dissolve do that.',
    how: 'Slats near the pointer turn flat and open, with the effect tapering off above and below. Each is an SVG shape on a spring, and drawing halts once the blind settles. It runs a gentle self-demonstration, follows finger drags while vertical page scrolling still works, accepts arrow keys, and skips animation for reduced-motion users.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-blinds.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Reach, in slats'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineBlinds } from '@/components/ui/line-blinds'

export function Example() {
  return <LineBlinds className="max-w-xl" />
}`,
  related: ['line-rack'],
}
