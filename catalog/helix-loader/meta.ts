import type { ComponentMeta } from '../types'

export const helixLoader: ComponentMeta = {
  name: 'helix-loader',
  title: 'Helix Loader',
  description: 'Two strands of dots twisting around each other like DNA, joined by rungs that fold flat as they turn.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['dna spinner', 'double helix', 'biotech', 'dots loader', 'wave dots', 'science app'],
  about: {
    use: 'An obvious match for genetics, health and research software while a sequence aligns or a report compiles, and a decent wide alternative to a spinner in any full-width panel. Its width grows with the number of rungs, so check narrow cards. For a compact square indicator choose Radar Loader or Gooey Loader.',
    how: 'No real 3D is involved: each column has two dots that travel up and down while shrinking and fading, offset in time, and a rung that scales flat as they cross, which the eye reads as a twist. All CSS keyframes on transform and opacity, paused off screen. Reduced motion stops everything, leaving the dots at the centre line.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/helix-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '72', description: 'Width and height in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the strands, as a hex value. The surrounding text colour when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'rungs', type: 'number', default: '10', description: 'How many rungs the helix has.' },
    { name: 'label', type: 'string', default: "'Loading'", description: 'What a screen reader says.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size', min: 24, max: 160, step: 4, default: 72 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'rungs', label: 'Rungs', min: 4, max: 20, step: 1, default: 10 },
  ],
  usage: `import { HelixLoader } from '@/components/ui/helix-loader'

export function Example() {
  return <HelixLoader label="Saving your work" />
}`,
  related: ['cube-loader', 'ring-loader', 'gooey-loader'],
}
