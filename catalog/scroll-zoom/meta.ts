import type { ComponentMeta } from '../types'

export const scrollZoom: ComponentMeta = {
  name: 'scroll-zoom',
  title: 'Scroll Zoom',
  description: 'An image that starts as a small rounded tile and grows to full bleed as you scroll past it.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  fill: true,
  tags: ['scroll zoom', 'image zoom', 'full bleed', 'scroll reveal image', 'scale on scroll', 'hero image'],
  about: {
    use: 'Use for a hero image, a chapter divider or a product showcase where the full-bleed reveal gives the moment gravity. Best when the image is wide and horizontally centred, since the scale animates from centre. Avoid it for images that have important content at the edges - they will be cropped during the tile phase.',
    how: 'The outer div is as tall as scrollHeight, which controls the speed of the zoom. The inner element is pinned by sticky positioning and WASP drives scale + borderRadius from the tile state to full bleed. Both properties are GPU-composited. The lag (0.5 s) gives a satisfying trailing feel on fast scrolls.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll', 'use-wasp'],
  files: [{ path: 'registry/ui/scroll-zoom.tsx', type: 'registry:ui' }],
  props: [
    { name: 'src', type: 'string', description: 'Image source URL.' },
    { name: 'alt', type: 'string', default: "''", description: 'Alt text for the image.' },
    { name: 'fromScale', type: 'number', default: '0.5', description: 'Starting scale of the tile (0.5 = half size).' },
    { name: 'fromRadius', type: 'number', default: '24', description: 'Starting border radius in pixels.' },
    { name: 'scrollHeight', type: 'number', default: '1200', description: 'Height of the scroll zone in pixels.' },
  ],
  controls: [
    { type: 'range', prop: 'fromScale', label: 'Start scale', min: 0.2, max: 0.9, step: 0.05, default: 0.5 },
    { type: 'range', prop: 'fromRadius', label: 'Start radius (px)', min: 0, max: 80, step: 4, default: 24 },
    { type: 'range', prop: 'scrollHeight', label: 'Scroll height (px)', min: 600, max: 2400, step: 200, default: 1200 },
  ],
  usage: `'use client'

import { ScrollZoom } from '@/components/ui/scroll-zoom'

export function Example() {
  return (
    <ScrollZoom
      src="/images/landscapes/heather-mist.webp"
      alt="Heather mist"
      fromScale={0.4}
    />
  )
}`,
  related: ['parallax-layers', 'scroll-reveal', 'scroll-fill-text'],
}
