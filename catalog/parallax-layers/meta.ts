import type { ComponentMeta } from '../types'

export const parallaxLayers: ComponentMeta = {
  name: 'parallax-layers',
  title: 'Parallax Layers',
  description: 'Stacked image layers that move at different depths as you scroll past the scene, with an optional headline.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  fill: true,
  tags: ['parallax', 'depth scroll', 'layered images', '3d scroll', 'hero parallax', 'scroll depth'],
  about: {
    use: 'Use for a cinematic hero section or a chapter break where you want the scene to feel physically deep. Two or three layers at different depths is usually enough - four or more rarely adds to the effect and costs extra compositing. Keep images colour-matched or tone-mapped so the layers read as one coherent scene.',
    how: 'Each layer is a full-bleed image inside an overflow-hidden container. WASP onScroll with scrub drives a translateY on each layer, with the amount of travel proportional to its depth value (0 = pinned, 1 = scrolls with the page). A depth between 0 and 1 gives the near-to-far parallax feel. WASP\'s lag parameter softens the motion so it doesn\'t feel mechanical.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll', 'use-wasp'],
  files: [{ path: 'registry/ui/parallax-layers.tsx', type: 'registry:ui' }],
  props: [
    { name: 'layers', type: 'ParallaxLayer[]', description: 'Image layers from back to front. Each has src, depth (0–1+), and optional z-index.' },
    { name: 'headline', type: 'string', description: 'Headline text shown on top of the layers.' },
    { name: 'caption', type: 'string', description: 'Sub-line shown below the headline.' },
    { name: 'height', type: 'number', default: '500', description: 'Scene height in pixels.' },
    { name: 'textColor', type: 'string', description: 'Override text colour.' },
  ],
  controls: [
    { type: 'text', prop: 'headline', label: 'Headline', default: 'Into the deep' },
    { type: 'text', prop: 'caption', label: 'Caption', default: 'Scroll to explore' },
    { type: 'range', prop: 'height', label: 'Height (px)', min: 300, max: 700, step: 50, default: 500 },
  ],
  snippet: {
    attributes: `layers={[
  { src: '/images/landscapes/heather-mist.webp', depth: 0.1 },
  { src: '/images/landscapes/rolling-meadows.webp', depth: 0.6 },
]}`,
  },
  usage: `'use client'

import { ParallaxLayers } from '@/components/ui/parallax-layers'

export function Example() {
  return (
    <ParallaxLayers
      headline="Into the deep"
      caption="Scroll to explore"
      layers={[
        { src: '/images/landscapes/heather-mist.webp', depth: 0.1 },
        { src: '/images/landscapes/rolling-meadows.webp', depth: 0.5 },
      ]}
    />
  )
}`,
  related: ['scroll-zoom', 'scroll-reveal', 'sticky-steps'],
}
