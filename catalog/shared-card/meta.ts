import type { ComponentMeta } from '../types'

export const sharedCard: ComponentMeta = {
  name: 'shared-card',
  title: 'Shared Card',
  description: 'A grid card that expands into a full detail overlay and back - focus managed, Escape closes, with a smooth scale-in animation.',
  category: 'transitions',
  addedIn: '0.4.0',
  tags: ['shared card', 'expand card', 'card expand', 'grid expand', 'FLIP transition', 'detail card', 'modal card'],
  about: {
    use: 'Use for a photo grid, a team directory, a product catalogue - anywhere a card needs a richer detail view without a full page navigation. The card in the grid dims to signal the expanded state. The overlay is a full modal with focus management and Escape support, so keyboard and screen-reader users can navigate it.',
    how: 'The overlay animates scale + opacity on mount with WASP. Focus moves into the overlay on open and returns to the grid on close. Click outside or press Escape to close. The overlay is a fixed dialog with aria-modal to match the semantics.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp'],
  files: [{ path: 'registry/ui/shared-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'cardId', type: 'string', description: 'Unique id for this card within the SharedCardGrid.' },
    { name: 'detail', type: 'ReactNode', description: 'Extra content shown only in the expanded detail overlay.' },
  ],
  usage: `'use client'

import { SharedCardGrid, SharedCard } from '@/components/ui/shared-card'

const items = [
  { id: 'valley', title: 'Dry Valley' },
  { id: 'chapel', title: 'Misty Chapel' },
]

export function Example() {
  return (
    <SharedCardGrid className="grid grid-cols-3 gap-4">
      {items.map((item) => (
        <SharedCard key={item.id} cardId={item.id} detail={<p>Full detail here</p>}>
          <div className="rounded-xl bg-neutral-100 p-4">{item.title}</div>
        </SharedCard>
      ))}
    </SharedCardGrid>
  )
}`,
  controls: [],
  related: ['view-switch', 'curtain-transition', 'page-transition'],
}
