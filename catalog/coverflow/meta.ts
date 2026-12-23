import type { ComponentMeta } from '../types'

export const coverflow: ComponentMeta = {
  name: 'coverflow',
  title: 'Coverflow',
  category: 'three-d',
  description: 'iTunes-style rotating card gallery where side cards tilt away in CSS 3D perspective.',
  addedIn: '0.4.0',
  tags: ['coverflow', 'itunes', '3d carousel', 'card carousel', 'rotated cards', 'css 3d'],
  about: {
    use: 'Music or podcast libraries, app showcase sections, or any collection where the visual depth helps convey "there is more to explore." The active card is full-size and straight; side cards are smaller and angled. Click a side card to bring it front. Keyboard-navigable with arrow keys.',
    how: 'Each card has a CSS 3D rotateY transform. The active card has no rotation; cards to the left rotate by sideAngle, cards to the right by minus sideAngle. translateX pushes them apart. All transforms are computed on each render from the active index, no manual DOM writes. Scale and opacity fall off with distance from the active index.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/coverflow.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'CoverflowItem[]', description: 'Gallery items. Each has src, optional alt and label.' },
    { name: 'itemWidth', type: 'number', default: '220', description: 'Card width in px.' },
    { name: 'itemHeight', type: 'number', default: '300', description: 'Card height in px.' },
    { name: 'visibleSides', type: 'number', default: '2', description: 'Number of visible cards on each side of active.' },
    { name: 'sideAngle', type: 'number', default: '55', description: 'Side card Y rotation in degrees.' },
    { name: 'radius', type: 'number', default: '8', description: 'Card corner radius in px.' },
    { name: 'arrows', type: 'boolean', default: 'true', description: 'Show previous/next arrow buttons.' },
    { name: 'reflection', type: 'boolean', default: 'false', description: 'Show floor reflection under active card.' },
    { name: 'defaultIndex', type: 'number', default: '0', description: 'Starting index.' },
  ],
  controls: [
    { type: 'range', prop: 'sideAngle', label: 'Side angle (°)', min: 20, max: 80, step: 5, default: 55 },
    { type: 'range', prop: 'visibleSides', label: 'Visible sides', min: 1, max: 4, step: 1, default: 2 },
    { type: 'range', prop: 'radius', label: 'Radius (px)', min: 0, max: 20, step: 2, default: 8 },
    { type: 'boolean', prop: 'reflection', label: 'Reflection', default: false },
  ],
  playable: true,
  usage: `import { Coverflow } from '@/components/ui/coverflow'

export function Example() {
  return (
    <Coverflow
      items={[
        { src: '/images/mountains/alpine-dusk.webp', alt: 'Alpine dusk' },
        { src: '/images/mountains/blue-peaks.webp', alt: 'Blue peaks' },
        { src: '/images/mountains/lake-range.webp', alt: 'Lake range' },
        { src: '/images/mountains/rocky-spires.webp', alt: 'Rocky spires' },
        { src: '/images/mountains/snow-summit.webp', alt: 'Snow summit' },
      ]}
    />
  )
}`,
  related: ['cube-gallery', 'carousel-ring', 'ken-burns'],
}
