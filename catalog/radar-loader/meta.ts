import type { ComponentMeta } from '../types'

export const radarLoader: ComponentMeta = {
  name: 'radar-loader',
  title: 'Radar Loader',
  description: 'A sweeping radar whose blips light up as the beam passes over them.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['scanning animation', 'sweep', 'searching indicator', 'nearby devices', 'sonar', 'security scan'],
  about: {
    use: 'Use it where the wait is a search: pairing Bluetooth devices, looking for drivers nearby, running a vulnerability or virus scan. The blips suggest things being found, which would mislead during an ordinary save or page load. Ring Loader is the neutral option for those, and it can show progress.',
    how: 'Rings and crosshairs are stacked CSS gradients, the sweep is a rotating conic gradient, and each blip has an opacity keyframe delayed according to its bearing so it flashes as the beam passes. Blip positions are fixed, not random or data-driven. No script runs per frame. Off screen it pauses; with reduced motion the beam rests and blips stay faintly lit.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/radar-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '88', description: 'Width and height in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the radar, as a hex value. The surrounding text colour when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'blips', type: 'number', default: '4', description: 'How many blips light up as the sweep passes, up to 6.' },
    { name: 'label', type: 'string', default: "'Loading'", description: 'What a screen reader says.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size', min: 24, max: 160, step: 4, default: 88 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'blips', label: 'Blips', min: 0, max: 6, step: 1, default: 4 },
  ],
  usage: `import { RadarLoader } from '@/components/ui/radar-loader'

export function Example() {
  return <RadarLoader label="Saving your work" />
}`,
  related: ['ring-loader', 'cube-loader', 'helix-loader'],
}
