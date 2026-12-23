import type { ComponentMeta } from '../types'

export const carouselRing: ComponentMeta = {
  name: 'carousel-ring',
  title: 'Carousel Ring',
  description: 'Cards standing in a ring that turns by itself, can be spun by hand and stops under the pointer.',
  category: 'three-d',
  addedIn: '0.4.0',
  tags: ['3d carousel', 'ring carousel', 'rotating gallery', 'circular carousel', 'drag', 'inertia'],
  about: {
    use: 'For a shelf of equals, where no card is more important than the next: film posters, record sleeves, a season’s menu. Eight or so make a full ring. The back half is dimmed and cannot be read, so it is for browsing rather than for finding. If visitors arrive knowing what they want, give them a plain grid.',
    how: 'The radius is worked out from the number and width of the cards, so they always meet with the gap you ask for. One CSS 3D transform turns the ring and each card fades with its distance. Dragging follows the finger and a throw glides to a stop. Only the front card is reachable by keyboard; arrows and buttons bring the next one round. With reduced motion it stays still until asked.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'wasp'],
  files: [{ path: 'registry/ui/carousel-ring.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'ReactNode[]', description: 'The cards. Six to twelve make a good ring.' },
    { name: 'labels', type: 'string[]', description: 'What each card is called, in the same order.' },
    { name: 'itemWidth', type: 'number', default: '170', description: 'Width of a card in pixels.' },
    { name: 'itemHeight', type: 'number', default: '230', description: 'Height of a card in pixels.' },
    { name: 'gap', type: 'number', default: '18', description: 'Space between neighbours in pixels.' },
    { name: 'tilt', type: 'number', default: '-8', description: 'Degrees the ring is tipped towards you.' },
    { name: 'speed', type: 'number', default: '8', description: 'Degrees a second it turns by itself.' },
    { name: 'label', type: 'string', default: '\'Carousel\'', description: 'What it is called for screen readers.' },
  ],
  controls: [
    { type: 'range', prop: 'itemWidth', label: 'Card width', min: 90, max: 240, step: 5, default: 170 },
    { type: 'range', prop: 'itemHeight', label: 'Card height', min: 120, max: 320, step: 5, default: 230 },
    { type: 'range', prop: 'gap', label: 'Gap', min: 0, max: 80, step: 2, default: 18 },
    { type: 'range', prop: 'tilt', label: 'Tilt (deg)', min: -30, max: 20, step: 1, default: -8 },
    { type: 'range', prop: 'speed', label: 'Speed (deg/s)', min: -40, max: 40, step: 1, default: 8 },
  ],
  usage: `import { CarouselRing } from '@/components/ui/carousel-ring'

const films = ['Tide', 'Ember', 'Low Sun', 'Harbour', 'Field Notes', 'North', 'Salt', 'Glass']

export function Example() {
  return <CarouselRing labels={films} items={films.map((film) => <div key={film} className="grid size-full place-items-center rounded-xl bg-neutral-200 dark:bg-neutral-800">{film}</div>)} />
}`,
  related: ['coverflow', 'cube-gallery', 'swipe-deck'],
}
