import type { ComponentMeta } from '../types'

export const stackingCards: ComponentMeta = {
  name: 'stacking-cards',
  title: 'Stacking Cards',
  description: 'Cards that pin and stack as you scroll, with the buried ones shrinking slightly to show depth.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  fill: true,
  tags: ['stacking cards', 'card stack', 'sticky cards', 'layered cards', 'scroll stack', 'depth stack'],
  about: {
    use: 'Use for a sequence of distinct ideas, pricing tiers or chapter summaries where the visual accumulation of cards signals progress. Limit to four or five cards - more and the shrink effect makes the bottom cards too small to read comfortably. Each card should be fully self-contained at the width it ends up.',
    how: 'Each StackingCard uses CSS sticky positioning to pin to the top of the viewport. When the next card enters, WASP drives a scale + translateY on the card below, creating the depth effect. The transition is GPU-composited. Reduced motion makes the cards appear sequentially without animation.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll', 'use-wasp'],
  files: [{ path: 'registry/ui/stacking-cards.tsx', type: 'registry:ui' }],
  props: [
    { name: 'stepHeight', type: 'number', default: '350', description: 'Height each card occupies in the scroll timeline in pixels.' },
    { name: 'shrinkPerLevel', type: 'number', default: '0.03', description: 'Scale reduction per depth level (0.03 = 3% smaller).' },
  ],
  controls: [
    { type: 'range', prop: 'stepHeight', label: 'Step height (px)', min: 200, max: 600, step: 50, default: 350 },
    { type: 'range', prop: 'shrinkPerLevel', label: 'Shrink per level', min: 0.01, max: 0.08, step: 0.01, default: 0.03 },
  ],
  usage: `'use client'

import { StackingCards, StackingCard } from '@/components/ui/stacking-cards'

export function Example() {
  return (
    <StackingCards>
      <StackingCard color="#f5f5f4">
        <h2>Chapter one</h2>
        <p>Content for the first card.</p>
      </StackingCard>
      <StackingCard color="#e7e5e4">
        <h2>Chapter two</h2>
        <p>Content for the second card.</p>
      </StackingCard>
    </StackingCards>
  )
}`,
  related: ['sticky-steps', 'scroll-reveal', 'horizontal-scroll'],
}
