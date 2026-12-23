import type { ComponentMeta } from '../types'

export const borderLightCard: ComponentMeta = {
  name: 'border-light-card',
  title: 'Border Light Card',
  description: 'A grid of cards whose borders light up near the pointer, with the glow shared seamlessly across neighbouring cards.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['border glow', 'spotlight border', 'hover card', 'grid cards', 'pointer light', 'feature grid'],
  about: {
    use: 'Best for feature or pricing grids where you want subtle interactivity without distracting the reader. The shared effect ties a whole grid together as one surface, so it reads as a system rather than isolated boxes. Avoid it on dense data tables where the per-cell cost adds up, and skip it on touch-only screens where it cannot activate.',
    how: 'The container tracks pointer position and writes per-card local coordinates as CSS variables on each card element directly through DOM style, so there is no setState call per move. A ::before pseudo-element on each card draws a radial gradient centred on those variables; it shows only on the border using mask-composite to cut out the interior, leaving the glow on the rim alone.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/border-light-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'BorderLightCardItem[]', description: 'The cards, two or more. Each item has children and an optional className.' },
    { name: 'hue', type: 'number', default: '220', description: 'Border-light hue, 0–360.' },
    { name: 'gap', type: 'number', default: '16', description: 'Gap between cards in pixels.' },
    { name: 'minWidth', type: 'number', default: '240', description: 'Minimum card width; the grid wraps automatically.' },
  ],
  controls: [
    { type: 'range', prop: 'hue', label: 'Glow hue', min: 0, max: 360, step: 5, default: 220 },
    { type: 'range', prop: 'gap', label: 'Gap (px)', min: 4, max: 32, step: 4, default: 16 },
    { type: 'range', prop: 'minWidth', label: 'Min card width', min: 160, max: 360, step: 20, default: 240 },
  ],
  playable: true,
  usage: `'use client'

import { BorderLightCard } from '@/components/ui/border-light-card'

export function Example() {
  return (
    <BorderLightCard
      hue={220}
      items={[
        { children: <div className="space-y-2"><div className="font-semibold">Ship faster</div><div className="text-sm opacity-60">Pre-built components, ready to drop in.</div></div> },
        { children: <div className="space-y-2"><div className="font-semibold">Dark mode</div><div className="text-sm opacity-60">Every component supports light and dark.</div></div> },
        { children: <div className="space-y-2"><div className="font-semibold">Accessible</div><div className="text-sm opacity-60">Focus rings, ARIA labels, keyboard nav built in.</div></div> },
      ]}
    />
  )
}`,
  related: ['glass-card', 'expand-card', 'stat-card'],
}
