import type { ComponentMeta } from '../types'

export const imageAccordion: ComponentMeta = {
  name: 'image-accordion',
  title: 'Image Accordion',
  category: 'media',
  description: 'Strips that expand on hover or focus to reveal a full image and caption, with the others shrinking aside.',
  addedIn: '0.4.0',
  tags: ['image gallery', 'accordion', 'expand strips', 'hover reveal', 'photo gallery', 'panel reveal'],
  about: {
    use: 'A compact way to browse four to six images in one row or column without pagination. Works well for team photos, feature highlights and destination previews. Keep images the same aspect ratio and pick ones that read even when narrow. On touch, tapping a strip opens it; the first one starts open so there is always something visible.',
    how: 'Each strip is a flex child, and the active one has a larger flex value. CSS transitions on the flex property ease the expansion. The caption fades in only on the active strip, with a gradient scrim so text is legible over any photograph. All transitions stop under reduced motion.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/image-accordion.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'ImageAccordionItem[]', description: 'Images with optional title and subtitle. Three to six work best.' },
    { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Whether strips sit side by side or stacked.' },
    { name: 'size', type: 'number', default: '400', description: 'Height (horizontal) or width (vertical) of the whole accordion in px.' },
    { name: 'radius', type: 'number', default: '12', description: 'Corner radius in px.' },
    { name: 'collapsedFlex', type: 'number', default: '1', description: 'Flex weight of a closed strip.' },
    { name: 'expandedFlex', type: 'number', default: '4', description: 'Flex weight of the open strip.' },
    { name: 'defaultOpen', type: 'number', default: '0', description: 'Index of the strip that starts open.' },
  ],
  controls: [
    { type: 'select', prop: 'orientation', label: 'Orientation', options: ['horizontal', 'vertical'], default: 'horizontal' },
    { type: 'range', prop: 'size', label: 'Size (px)', min: 200, max: 600, step: 20, default: 400 },
    { type: 'range', prop: 'expandedFlex', label: 'Open width', min: 2, max: 8, step: 0.5, default: 4 },
    { type: 'range', prop: 'radius', label: 'Radius (px)', min: 0, max: 24, step: 2, default: 12 },
  ],
  playable: true,
  snippet: {
    children: `items={[
    { src: '/images/landscapes/rolling-meadows.webp', alt: 'Rolling meadows', title: 'Rolling Meadows', subtitle: 'Peak season' },
    { src: '/images/landscapes/heather-mist.webp', alt: 'Heather and mist', title: 'Heather Mist', subtitle: 'Early morning' },
    { src: '/images/landscapes/storm-valley.webp', alt: 'Storm valley', title: 'Storm Valley', subtitle: 'August' },
  ]}`,
  },
  usage: `import { ImageAccordion } from '@/components/ui/image-accordion'

export function Example() {
  return (
    <ImageAccordion
      className="w-full"
      size={380}
      items={[
        { src: '/images/landscapes/rolling-meadows.webp', alt: 'Rolling meadows', title: 'Rolling Meadows', subtitle: 'Peak season' },
        { src: '/images/landscapes/heather-mist.webp', alt: 'Heather and mist', title: 'Heather Mist', subtitle: 'Early morning' },
        { src: '/images/landscapes/storm-valley.webp', alt: 'Storm valley', title: 'Storm Valley', subtitle: 'August' },
        { src: '/images/landscapes/golden-terraces.webp', alt: 'Golden terraces', title: 'Golden Terraces', subtitle: 'Harvest' },
      ]}
    />
  )
}`,
  related: ['compare-slider', 'lightbox-gallery', 'ken-burns'],
}
