import type { ComponentMeta } from '../types'

export const arrowLink: ComponentMeta = {
  name: 'arrow-link',
  title: 'Arrow Link',
  description: 'A text link whose arrow slides away and returns from a different direction on hover, like a looping exit and entrance.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['arrow link', 'read more', 'text link', 'hover arrow', 'animated link', 'cta link'],
  about: {
    use: 'Use it for "Read more", "Learn more" and similar secondary CTAs at the bottom of cards, blog previews, or feature rows. The re-entering arrow signals that the link leads somewhere new. Keep the label short, three to five words, so the arrow completes its travel before the user can click.',
    how: 'Two copies of the arrow icon are stacked inside a small overflow-hidden container. On rest, one is visible and the other sits outside the frame. A CSS transform transition moves both on hover: the first exits in one direction while the second enters from the opposite side. All motion is on transform so it stays on the compositor thread. No JS runs at all.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/arrow-link.tsx', type: 'registry:ui' }],
  props: [
    { name: 'direction', type: "'right' | 'up-right' | 'right-loop'", default: "'up-right'", description: 'Direction the arrow exits and enters.' },
    { name: 'duration', type: 'number', default: '0.35', description: 'Seconds the animation takes.' },
    { name: 'href', type: 'string', description: 'Link destination.' },
  ],
  controls: [
    { type: 'select', prop: 'direction', label: 'Direction', options: ['right', 'up-right', 'right-loop'], default: 'up-right' },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.1, max: 1, step: 0.05, default: 0.35 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 12, max: 28, step: 1, default: 16, demoOnly: true },
  ],
  usage: `import { ArrowLink } from '@/components/ui/arrow-link'

export function Example() {
  return <ArrowLink href="/blog/post">Read the full story</ArrowLink>
}`,
  related: ['link-underline', 'roll-button', 'chevron-button'],
}
