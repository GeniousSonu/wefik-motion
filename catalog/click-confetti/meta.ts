import type { ComponentMeta } from '../types'

export const clickConfetti: ComponentMeta = {
  name: 'click-confetti',
  title: 'Click Confetti',
  description: 'Coloured paper is thrown up from the click and tumbles back down under gravity.',
  category: 'cursor',
  addedIn: '0.3.0',
  tags: ['confetti', 'celebration', 'success animation', 'party popper', 'reward', 'gamification'],
  about: {
    use: 'Save it for moments worth marking, such as a completed onboarding checklist, a first sale or a birthday message. Fired on every ordinary click it soon grates. Pieces are clipped to the wrapper, so give it a generous area around the trigger. It answers presses only and cannot be fired from code.',
    how: 'Each press creates up to 60 small coloured spans and animates them up, then down, with three Web Animations keyframes that imitate gravity. There is no canvas, physics engine or loop, and elements are deleted when done, so very high counts on slow phones are the main cost. It works on touch and does nothing under reduced motion.',
  },
  playable: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/click-confetti.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '8', description: 'Size of each piece in pixels.' },
    { name: 'duration', type: 'number', default: '1200', description: 'How long a click animates, in milliseconds.' },
    { name: 'count', type: 'number', default: '24', description: 'How many pieces each click throws.' },
    { name: 'color', type: 'string', description: 'One CSS colour for every piece. A bright mix when left out.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Piece size', min: 4, max: 20, step: 1, default: 8 },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 500, max: 3000, step: 100, default: 1200 },
    { type: 'range', prop: 'count', label: 'Pieces', min: 4, max: 60, step: 2, default: 24 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
  ],
  usage: `import { ClickConfetti } from '@/components/ui/click-confetti'

export function Example() {
  return (
    <ClickConfetti className="grid h-64 place-items-center rounded-2xl border">
      Click anywhere
    </ClickConfetti>
  )
}`,
  related: ['click-burst', 'click-ripple', 'click-float'],
}
