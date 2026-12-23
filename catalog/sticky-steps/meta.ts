import type { ComponentMeta } from '../types'

export const stickySteps: ComponentMeta = {
  name: 'sticky-steps',
  title: 'Sticky Steps',
  description: 'A pinned image panel whose picture changes as the matching text step scrolls into view - classic for product tours.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  fill: true,
  tags: ['sticky scroll', 'product tour', 'feature walkthrough', 'scroll steps', 'bento scroll', 'timeline scroll'],
  about: {
    use: 'Use for a feature-by-feature walkthrough where each step deserves its own supporting visual. Three to six steps is the right range - fewer than three feels like overkill for the layout, more than six means the visitor has forgotten the first step by the time they reach the last. On mobile each step gets its image inline since there is no room for a sticky panel.',
    how: 'Each step element gets an onScroll trigger that fires at 50% of the viewport height, so the active picture changes at the exact moment the step is in the visual centre. Image transitions use CSS opacity and scale, which are GPU-composited and cheap. WASP handles cleanup and scroll batching.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll', 'use-wasp'],
  files: [{ path: 'registry/ui/sticky-steps.tsx', type: 'registry:ui' }],
  props: [
    { name: 'steps', type: 'StickyStep[]', description: 'Each step has a label, body text, an image src, and an optional imageAlt.' },
    { name: 'stepHeight', type: 'number', default: '300', description: 'Minimum height of each text step in pixels - more height = longer dwell time on each image.' },
  ],
  controls: [
    { type: 'range', prop: 'stepHeight', label: 'Step height (px)', min: 180, max: 500, step: 20, default: 300 },
  ],
  snippet: {
    attributes: `steps={[
  { label: 'Step one', body: 'Description here.', image: '/images/landscapes/heather-mist.webp' },
  { label: 'Step two', body: 'Description here.', image: '/images/landscapes/green-ridges.webp' },
]}`,
  },
  usage: `'use client'

import { StickySteps } from '@/components/ui/sticky-steps'

export function Example() {
  return (
    <StickySteps
      steps={[
        { label: 'Connect your data', body: 'Link your data source in seconds.', image: '/images/landscapes/heather-mist.webp' },
        { label: 'Configure your view', body: 'Pick the columns and filters that matter.', image: '/images/landscapes/green-ridges.webp' },
        { label: 'Share the result', body: 'Export or embed with one click.', image: '/images/landscapes/farm-hills.webp' },
      ]}
    />
  )
}`,
  related: ['parallax-layers', 'scroll-reveal', 'stacking-cards'],
}
