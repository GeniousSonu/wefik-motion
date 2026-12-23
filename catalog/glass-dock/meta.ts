import type { ComponentMeta } from '../types'

export const glassDock: ComponentMeta = {
  name: 'glass-dock',
  title: 'Glass Dock',
  description: 'A glass dock whose icons swell under the pointer or keyboard focus and make room for each other, with labels, badges and an open-app dot.',
  category: 'navigation',
  addedIn: '0.1.0',
  tags: ['macos dock', 'magnify on hover', 'bottom navigation', 'app launcher', 'frosted toolbar', 'icon bar'],
  about: {
    use: 'For a handful of top-level destinations or tools shown as icons: a web desktop, a design app\'s tool shelf, the quick links floating at the bottom of a portfolio. It works up to perhaps eight or nine items before they crowd. Where labels matter more than icons, a text header such as Morph Menu is the better navigation.',
    how: 'Each pointer move scales nearby icons along a cosine curve and shifts the others with transforms, written directly to the DOM so layout never changes. The plate is Glass Surface, installed alongside, showing blurred backdrop glass. Touch devices and reduced motion keep icons at rest size; keyboard focus magnifies for mouse users, and clicks hop unless motion is reduced.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe', 'glass-surface'],
  files: [{ path: 'registry/ui/glass-dock.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: '{ label; icon; href?; onSelect?; color?; active?; badge? }[]', description: 'Links have an href; buttons have onSelect. color paints the tile, active shows a dot, badge shows a count.' },
    { name: 'magnification', type: 'number', default: '1.6', description: 'Largest item size, as a multiple.' },
    { name: 'distance', type: 'number', default: '140', description: 'How far from the pointer items still grow.' },
    { name: 'label', type: 'string', default: "'Dock'", description: 'Accessible name of the dock.' },
    { name: 'size', type: 'number', default: '48', description: 'Width and height of each icon in pixels.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
  ],
  controls: [
    { type: 'range', prop: 'magnification', label: 'Magnification', min: 1, max: 2, step: 0.1, default: 1.6 },
    { type: 'range', prop: 'distance', label: 'Distance', min: 40, max: 240, step: 10, default: 140 },
    { type: 'range', prop: 'size', label: 'Icon size', min: 28, max: 72, step: 2, default: 48 },
    { type: 'select', prop: 'theme', label: 'Glass', options: ['auto', 'light', 'dark'], default: 'auto' },
  ],
  snippet: { attributes: 'items={items}' },
  usage: `'use client'

import { GlassDock } from '@/components/ui/glass-dock'

const items = [
  { label: 'Home', icon: '⌂', href: '/', color: '#2563eb', active: true },
  { label: 'Search', icon: '⌕', onSelect: () => console.log('search') },
]

export function Example() {
  return <GlassDock items={items} />
}`,
  related: ['magnetic-button'],
}
