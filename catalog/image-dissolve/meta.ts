import type { ComponentMeta } from '../types'

export const imageDissolve: ComponentMeta = {
  name: 'image-dissolve',
  title: 'Image Dissolve',
  description: 'One picture breaks apart into the next as you scroll, with a crossfade fallback.',
  category: 'scroll',
  scrolls: true,
  addedIn: '0.1.0',
  tags: ['scroll transition', 'before and after', 'dissolve effect', 'noise transition', 'image swap', 'scrollytelling'],
  about: {
    use: 'Tells a before-and-after story as the reader moves down: a renovation, a product redesign, day turning to night on a travel page. Both pictures should share framing. When readers need to compare at their own pace, a draggable comparison slider is better, and Morph Gallery handles more than two images.',
    how: 'Two stacked img elements are the fallback, crossfading by progress; once both load with CORS permission, a WebGL shader draws a grainy dissolve between them, redrawing only when progress changes. Progress follows the page or nearest scrolling box, or your own prop. Touch scrolling drives it too. Reduced motion shows the second picture outright.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas'],
  files: [{ path: 'registry/ui/image-dissolve.tsx', type: 'registry:ui' }],
  props: [
    { name: 'from', type: 'string', description: 'Starting picture, same origin or CORS-enabled.' },
    { name: 'to', type: 'string', description: 'Ending picture.' },
    { name: 'alt', type: 'string', description: 'Description of the ending picture.' },
    { name: 'grain', type: 'number', default: '40', description: 'Fineness of the noise.' },
    { name: 'progress', type: 'number', description: '0 to 1. Without it, the dissolve follows scrolling: the nearest scrolling box, or the page.' },
  ],
  controls: [
    { type: 'range', prop: 'progress', label: 'Progress', min: 0, max: 1, step: 0.01, default: 0.5 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 4, max: 120, step: 2, default: 40 },
    { type: 'boolean', prop: 'scrub', label: 'Scroll to dissolve', default: true, demoOnly: true },
  ],
  snippet: { attributes: 'from="/one.jpg" to="/two.jpg" alt="Second view"' },
  usage: `import { ImageDissolve } from '@/components/ui/image-dissolve'

export function Example() {
  return <ImageDissolve from="/one.jpg" to="/two.jpg" alt="The finished room" />
}`,
  related: ['image-trail'],
}
