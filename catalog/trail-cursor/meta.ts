import type { ComponentMeta } from '../types'

export const trailCursor: ComponentMeta = {
  name: 'trail-cursor',
  fill: true,
  title: 'Trail Cursor',
  description: 'A spring-physics dot trail or ribbon that follows the pointer. Only appears on fine-pointer (mouse/trackpad) devices.',
  category: 'cursor',
  addedIn: '0.4.0',
  playable: true,
  tags: ['cursor', 'trail', 'spring', 'pointer', 'ribbon', 'dots', 'physics'],
  about: {
    use: 'Works well on creative portfolio pages, agency sites, and landing pages that want expressive pointer interaction. The `dots` mode gives a bubbly trailing sequence; the `ribbon` mode produces a smooth calligraphic stroke.',
    how: 'The first point is pulled towards the pointer and every other point towards the one before it, which is what bends the line. The dots are plain elements and the ribbon is a small canvas. All of it runs on the shared WASP frame loop, keeps the same pace on every screen, and stops once the last point has arrived. On touch it follows a finger drawn sideways. With reduced motion the ordinary cursor stays and nothing follows it.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe', 'wasp'],
  files: [{ path: 'registry/ui/trail-cursor.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content the cursor effect is scoped to.' },
    { name: 'mode', type: "'dots' | 'ribbon'", default: "'dots'", description: 'Visual style of the trail.' },
    { name: 'color', type: 'string', description: 'Dot/ribbon colour. Inherits from text colour.' },
    { name: 'length', type: 'number', default: '24', description: 'Number of trail segments.' },
    { name: 'stiffness', type: 'number', default: '0.18', description: 'Spring stiffness, 0–1. Higher = snappier.' },
    { name: 'size', type: 'number', default: '6', description: 'Dot radius in pixels.' },
  ],
  controls: [
    { type: 'select', prop: 'mode', label: 'Mode', options: ['dots', 'ribbon'], default: 'dots' },
    { type: 'range', prop: 'length', label: 'Length', min: 4, max: 48, step: 2, default: 24 },
    { type: 'range', prop: 'stiffness', label: 'Stiffness', min: 0.05, max: 0.5, step: 0.01, default: 0.18 },
    { type: 'range', prop: 'size', label: 'Size (px)', min: 2, max: 16, step: 1, default: 6 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
  ],
  presets: [
    { name: 'Dots', values: {} },
    { name: 'Ribbon', values: { mode: 'ribbon', size: 10, length: 32, stiffness: 0.12 } },
    { name: 'Comet', values: { length: 40, stiffness: 0.1, size: 8, color: '#f59e0b' } },
    { name: 'Tight', values: { stiffness: 0.4, length: 12 } },
  ],
  snippet: { children: '<p>Your content</p>' },
  usage: `import { TrailCursor } from '@/components/ui/trail-cursor'

export function Example() {
  return (
    <TrailCursor mode="dots" className="min-h-screen bg-neutral-950 text-white">
      <p>Move your cursor here</p>
    </TrailCursor>
  )
}`,
  related: ['blend-cursor', 'crosshair-cursor', 'pixel-cursor'],
}
