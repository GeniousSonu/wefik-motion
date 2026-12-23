import type { ComponentMeta } from '../types'

export const scrollProgress: ComponentMeta = {
  name: 'scroll-progress',
  title: 'Scroll Progress',
  description: 'A reading-progress bar or ring that tracks how far through a page or scrollable box the reader has scrolled.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  tags: ['reading progress', 'scroll bar', 'progress ring', 'page progress', 'scroll indicator', 'read progress'],
  about: {
    use: 'Drop it inside a long article or documentation page when readers benefit from knowing how far they are. The bar suits narrow viewports and persistent chrome; the ring suits immersive pages where the fixed bar would clash with a custom header. Avoid it on pages so short that scrolling is unremarkable.',
    how: 'WASP onScroll with scrub drives a scaleX on the bar or a stroke-dashoffset on the ring. Everything runs in a single rAF batch shared with the page, so there is no second scroll listener. The ring uses an SVG circle with a calculated dasharray. Reduced motion is handled by WASP internally.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll'],
  files: [{ path: 'registry/ui/scroll-progress.tsx', type: 'registry:ui' }],
  props: [
    { name: 'position', type: "'top' | 'bottom' | 'ring'", default: "'top'", description: 'Where the indicator appears.' },
    { name: 'showPercent', type: 'boolean', default: 'false', description: 'Show the percentage figure.' },
    { name: 'color', type: 'string', default: "'currentColor'", description: 'Accent colour as a CSS colour string.' },
    { name: 'thickness', type: 'number', default: '3', description: 'Bar or ring stroke thickness in pixels.' },
    { name: 'ringSize', type: 'number', default: '56', description: 'Diameter of the ring variant in pixels.' },
  ],
  controls: [
    { type: 'select', prop: 'position', label: 'Position', options: ['top', 'bottom', 'ring'], default: 'top' },
    { type: 'boolean', prop: 'showPercent', label: 'Show %', default: false },
    { type: 'color', prop: 'color', label: 'Colour', default: 'currentColor' },
    { type: 'range', prop: 'thickness', label: 'Thickness (px)', min: 2, max: 8, step: 1, default: 3 },
    { type: 'range', prop: 'ringSize', label: 'Ring size (px)', min: 40, max: 96, step: 4, default: 56 },
  ],
  usage: `'use client'

import { ScrollProgress } from '@/components/ui/scroll-progress'

export function Example() {
  return (
    <>
      <ScrollProgress position="top" color="#10b981" />
      <article className="prose mx-auto max-w-2xl px-4 py-24">
        {/* long article content */}
      </article>
    </>
  )
}`,
  related: ['scroll-reveal', 'scroll-spy', 'route-progress'],
}
