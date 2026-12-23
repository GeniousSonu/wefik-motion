import type { ComponentMeta } from '../types'

export const hoverRevealList: ComponentMeta = {
  name: 'hover-reveal-list',
  title: 'Hover Reveal List',
  category: 'media',
  description: 'A list of names where hovering shows a matching picture floating near the cursor; on touch, tapping expands the picture inline.',
  addedIn: '0.4.0',
  tags: ['hover image', 'cursor follower', 'team list', 'portfolio list', 'name reveal', 'link hover preview'],
  about: {
    use: 'Team pages, photography portfolios, editorial "featured" lists, and creative agency project listings. The floating image draws the eye without navigating away. Keep names concise, since the list is the primary element. On touch devices the image falls inline on tap, which is simpler and equally useful. Avoid very long lists where many images would float at once.',
    how: 'The floating image is a fixed-position div updated via element.style on pointermove, avoiding React re-renders per frame. Each item sets a CSS variable for a subtle rotation on its picture. On touch-only devices (detected via use-fine-pointer) the floating element is not rendered at all and expansion is managed by tapping, using a simple open-index state.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer'],
  files: [{ path: 'registry/ui/hover-reveal-list.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'HoverRevealItem[]', description: 'Items with name, optional meta, image URL and alt.' },
    { name: 'imageWidth', type: 'number', default: '220', description: 'Width of the floating picture in px.' },
    { name: 'imageHeight', type: 'number', default: '160', description: 'Height of the floating picture in px.' },
    { name: 'fontSize', type: 'string', default: "'1.1rem'", description: 'Font size for item names.' },
  ],
  controls: [
    { type: 'range', prop: 'imageWidth', label: 'Image width (px)', min: 100, max: 400, step: 10, default: 220 },
    { type: 'range', prop: 'imageHeight', label: 'Image height (px)', min: 80, max: 300, step: 10, default: 160 },
  ],
  playable: true,
  snippet: {
    children: `items={[
    { name: 'Morning Light', meta: '2024', image: '/images/landscapes/heather-mist.webp', imageAlt: 'Heather and mist' },
    { name: 'The Summit', meta: '2024', image: '/images/mountains/snow-summit.webp', imageAlt: 'Snow summit' },
    { name: 'Valley Floor', meta: '2023', image: '/images/landscapes/storm-valley.webp', imageAlt: 'Storm valley' },
  ]}`,
  },
  usage: `import { HoverRevealList } from '@/components/ui/hover-reveal-list'

export function Example() {
  return (
    <HoverRevealList
      items={[
        { name: 'Morning Light', meta: '2024', image: '/images/landscapes/heather-mist.webp', imageAlt: 'Heather and mist' },
        { name: 'The Summit', meta: '2024', image: '/images/mountains/snow-summit.webp', imageAlt: 'Snow summit' },
        { name: 'Valley Floor', meta: '2023', image: '/images/landscapes/storm-valley.webp', imageAlt: 'Storm valley' },
      ]}
    />
  )
}`,
  related: ['image-accordion', 'lightbox-gallery', 'compare-slider'],
}
