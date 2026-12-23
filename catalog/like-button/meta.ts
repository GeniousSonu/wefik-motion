import type { ComponentMeta } from '../types'

export const likeButton: ComponentMeta = {
  name: 'like-button',
  title: 'Like Button',
  description: 'A heart that pops, throws a few sparks and rolls the count on by one.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['heart button', 'favourite', 'social', 'toggle', 'reaction', 'twitter like'],
  about: {
    use: 'For posts, photos, comments and saved products. The reward is small and quick, so it can sit on every card in a feed. Give each one a label that names what is liked if there are many on a page. When you need more than one kind of reaction, use a menu instead of several hearts in a row.',
    how: 'It is a real toggle button with aria-pressed, and its name includes the count. The pop and the sparks are CSS, created only for a fresh like, so hearts that load already full stay quiet. The total comes from Rolling Number. It works alone or with its state set from outside, which suits optimistic updates. Reduced motion keeps the colour and drops the sparks.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'rolling-number'],
  files: [{ path: 'registry/ui/like-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'count', type: 'number', default: '0', description: 'The total to begin with.' },
    { name: 'defaultLiked', type: 'boolean', default: 'false', description: 'Whether it starts out liked.' },
    { name: 'liked', type: 'boolean', description: 'Sets the state from outside.' },
    { name: 'onLikedChange', type: '(liked: boolean) => void', description: 'Called with the new state.' },
    { name: 'color', type: 'string', default: '\'#e11d48\'', description: 'Colour of the full heart, as any CSS colour.' },
    { name: 'showCount', type: 'boolean', default: 'true', description: 'Shows the total.' },
    { name: 'size', type: '\'sm\' | \'md\' | \'lg\'', default: '\'md\'', description: 'Size of the button.' },
    { name: 'label', type: 'string', default: '\'Like\'', description: 'What it is called for screen readers.' },
  ],
  controls: [
    { type: 'range', prop: 'count', label: 'Count', min: 0, max: 5000, step: 1, default: 0 },
    { type: 'boolean', prop: 'defaultLiked', label: 'Starts liked', default: false },
    { type: 'color', prop: 'color', label: 'Colour', default: '#e11d48' },
    { type: 'boolean', prop: 'showCount', label: 'Show the count', default: true },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
  ],
  usage: `import { LikeButton } from '@/components/ui/like-button'

export function Example() {
  return <LikeButton count={248} />
}`,
  related: ['rolling-number', 'star-rating', 'click-burst'],
}
