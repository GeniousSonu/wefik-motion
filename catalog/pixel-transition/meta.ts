import type { ComponentMeta } from '../types'

export const pixelTransition: ComponentMeta = {
  name: 'pixel-transition',
  title: 'Pixel Transition',
  description: 'A grid of cells that covers and uncovers content in a staggered pattern - random, centre-out, or diagonal.',
  category: 'transitions',
  addedIn: '0.4.0',
  tags: ['pixel transition', 'grid transition', 'mosaic transition', 'tile reveal', 'cell transition', 'scatter reveal'],
  about: {
    use: 'Use for a playful or technical aesthetic where the pixelated reveal fits the brand. Random stagger gives an organic feel, centre-out is dramatic, diagonal is cinematic. Keep cells large enough to read as tiles - a 6×4 grid on a 400px container means each cell is about 67×100px, which is about right.',
    how: 'All cells are measured and given a delay based on the chosen stagger order. WASP drives opacity and scale in parallel. The delay is randomised per-transition for the random order so no two reveals look the same. Reduced motion skips the animation.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp'],
  files: [{ path: 'registry/ui/pixel-transition.tsx', type: 'registry:ui' }],
  props: [
    { name: 'view', type: 'string | number', description: 'Key of the currently visible view.' },
    { name: 'cols', type: 'number', default: '8', description: 'Number of grid columns.' },
    { name: 'rows', type: 'number', default: '6', description: 'Number of grid rows.' },
    { name: 'color', type: 'string', default: "'#171717'", description: 'Cell fill colour.' },
    { name: 'staggerOrder', type: "'random' | 'centre' | 'diagonal'", default: "'random'", description: 'Order in which cells are covered.' },
    { name: 'duration', type: 'number', default: '0.2', description: 'Duration for each cell animation in seconds.' },
    { name: 'maxDelay', type: 'number', default: '0.4', description: 'Maximum stagger delay across all cells in seconds.' },
  ],
  controls: [
    { type: 'range', prop: 'cols', label: 'Columns', min: 3, max: 16, step: 1, default: 8 },
    { type: 'range', prop: 'rows', label: 'Rows', min: 2, max: 12, step: 1, default: 6 },
    { type: 'select', prop: 'staggerOrder', label: 'Stagger order', options: ['random', 'centre', 'diagonal'], default: 'random' },
    { type: 'range', prop: 'maxDelay', label: 'Max delay (s)', min: 0.1, max: 1.0, step: 0.1, default: 0.4 },
  ],
  usage: `'use client'

import { useState } from 'react'
import { PixelTransition, PixelView } from '@/components/ui/pixel-transition'

export function Example() {
  const [view, setView] = useState('a')
  return (
    <PixelTransition view={view} staggerOrder="centre" className="h-64">
      <PixelView viewKey="a"><div className="p-8">View A</div></PixelView>
      <PixelView viewKey="b"><div className="p-8">View B</div></PixelView>
    </PixelTransition>
  )
}`,
  related: ['curtain-transition', 'slat-transition', 'view-switch'],
}
