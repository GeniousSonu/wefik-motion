import type { ComponentMeta } from '../types'

export const clickBurst: ComponentMeta = {
  name: 'click-burst',
  title: 'Click Burst',
  description: 'Short sparks fly out from the click in a ring, then fade, as on a like button.',
  category: 'cursor',
  addedIn: '0.3.0',
  tags: ['like button effect', 'spark burst', 'click particles', 'firework', 'micro interaction', 'favourite'],
  about: {
    use: 'The small reward for a small action: liking a post, saving a bookmark, ticking off a habit. Wrap just the button and its immediate surroundings so the sparks have room, because the wrapper clips them. Anything bigger, such as finishing a checkout or a course, deserves Click Confetti instead.',
    how: 'Between three and 24 short lines are created at the press point, spread evenly from a random starting angle, and flung outward with the Web Animations API while shrinking. They are removed on finish, so idle cost is nil. They take the text colour unless you set one, sit behind the children, and do not appear under reduced motion.',
  },
  playable: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/click-burst.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '80', description: 'How far the sparks fly, in pixels.' },
    { name: 'duration', type: 'number', default: '600', description: 'How long a click animates, in milliseconds.' },
    { name: 'count', type: 'number', default: '10', description: 'How many sparks fly out.' },
    { name: 'color', type: 'string', description: 'Any CSS colour. The surrounding text colour when left out.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Reach', min: 30, max: 200, step: 5, default: 80 },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 200, max: 2000, step: 50, default: 600 },
    { type: 'range', prop: 'count', label: 'Sparks', min: 3, max: 24, step: 1, default: 10 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
  ],
  usage: `import { ClickBurst } from '@/components/ui/click-burst'

export function Example() {
  return (
    <ClickBurst className="grid h-64 place-items-center rounded-2xl border">
      Click anywhere
    </ClickBurst>
  )
}`,
  related: ['click-ripple', 'click-confetti', 'click-float'],
}
