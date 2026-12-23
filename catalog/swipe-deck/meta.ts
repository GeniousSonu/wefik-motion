import type { ComponentMeta } from '../types'

export const swipeDeck: ComponentMeta = {
  name: 'swipe-deck',
  title: 'Swipe Deck',
  description: 'A stack of cards you can throw left or right with a drag, buttons, or the arrow keys.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['card swipe', 'tinder swipe', 'decision cards', 'swipeable', 'drag cards', 'stack cards'],
  about: {
    use: 'Good for decision flows: job candidates, product recommendations, media queues, or simple onboarding choices. It is playful by nature, so only reach for it when discarding a card in either direction has a clear meaning to the user. It is not a good fit for structured data where the user needs to compare items side by side.',
    how: 'Cards are absolutely positioned in a stack. Drag uses pointer capture to track movement even after the pointer leaves the card, writing transform and opacity directly to the DOM through a ref to avoid re-renders. Releasing past a threshold commits the throw with a CSS transition; releasing short of it springs back. Behind-cards scale down in steps via a CSS variable. Arrow-key dismissal and Ctrl-Z undo are keyboard-accessible.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/swipe-deck.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'ReactNode[]', description: 'The card contents, in order.' },
    { name: 'height', type: 'number', default: '320', description: 'Height of the deck area in pixels.' },
    { name: 'showButtons', type: 'boolean', default: 'true', description: 'Show left/right/undo navigation buttons.' },
    { name: 'showDots', type: 'boolean', default: 'true', description: 'Show position dots below the deck.' },
    { name: 'leftLabel', type: 'string', default: "'Skip'", description: 'Accessible label for the left-dismiss button.' },
    { name: 'rightLabel', type: 'string', default: "'Keep'", description: 'Accessible label for the right-dismiss button.' },
  ],
  controls: [
    { type: 'range', prop: 'height', label: 'Deck height (px)', min: 160, max: 480, step: 20, default: 320 },
    { type: 'boolean', prop: 'showButtons', label: 'Buttons', default: true },
    { type: 'boolean', prop: 'showDots', label: 'Dots', default: true },
  ],
  playable: true,
  usage: `'use client'

import { SwipeDeck } from '@/components/ui/swipe-deck'

const cards = [
  <div className="h-full rounded-2xl bg-white dark:bg-neutral-800 p-6 shadow-lg flex flex-col justify-between">
    <div className="text-lg font-semibold">Card one</div>
    <div className="text-sm opacity-60">Swipe right to keep, left to skip.</div>
  </div>,
]

export function Example() {
  return <SwipeDeck items={cards} height={300} />
}`,
  related: ['fan-cards', 'profile-card', 'notice-stack'],
}
