import type { ComponentMeta } from '../types'

export const glassDock: ComponentMeta = {
  name: 'glass-dock',
  title: 'Glass Dock',
  description: 'A frosted dock whose icons grow as the pointer or keyboard focus reaches them.',
  category: 'navigation',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe'],
  files: [{ path: 'registry/ui/glass-dock.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: '{ label; icon; href?; onSelect? }[]', description: 'Links have an href; buttons have onSelect.' },
    { name: 'magnification', type: 'number', default: '1.5', description: 'Largest item size, as a multiple.' },
    { name: 'distance', type: 'number', default: '120', description: 'How far from the pointer items still grow.' },
    { name: 'label', type: 'string', default: "'Dock'", description: 'Accessible name of the dock.' },
    { name: 'size', type: 'number', default: '40', description: 'Width and height of each icon in pixels.' },
  ],
  controls: [
    { type: 'range', prop: 'magnification', label: 'Magnification', min: 1, max: 2, step: 0.1, default: 1.5 },
    { type: 'range', prop: 'distance', label: 'Distance', min: 40, max: 240, step: 10, default: 120 },
    { type: 'range', prop: 'size', label: 'Icon size', min: 28, max: 72, step: 2, default: 40 },
  ],
  snippet: { attributes: 'items={items}' },
  usage: `'use client'

import { GlassDock } from '@/components/ui/glass-dock'

const items = [
  { label: 'Home', icon: '⌂', href: '/' },
  { label: 'Search', icon: '⌕', onSelect: () => console.log('search') },
]

export function Example() {
  return <GlassDock items={items} />
}`,
  related: ['magnetic-button'],
}
