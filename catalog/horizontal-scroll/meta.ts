import type { ComponentMeta } from '../types'

export const horizontalScroll: ComponentMeta = {
  name: 'horizontal-scroll',
  title: 'Horizontal Scroll',
  description: 'Vertical scrolling moves a horizontal row sideways, with a progress strip at the bottom.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  fill: true,
  tags: ['horizontal scroll', 'scroll hijack', 'sideways scroll', 'carousel scroll', 'sticky scroll', 'scroll gallery'],
  about: {
    use: 'Use for a gallery, timeline or card sequence that the reader should encounter left to right at a controlled pace. Avoid it for primary navigation - the browser\'s back button still scrolls vertically, which surprises users who expect it to go back a route. Best when every panel is visually self-contained and the sequence has a clear start and end.',
    how: 'The outer div is as tall as scrollHeight, which controls how slowly the horizontal motion happens. The inner row is pinned by position: sticky and translateX is driven by a scrubbed onScroll trigger. The travel distance is measured lazily on each frame so it handles dynamic content. A thin progress bar at the bottom echoes the scroll position.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll', 'use-wasp'],
  files: [{ path: 'registry/ui/horizontal-scroll.tsx', type: 'registry:ui' }],
  props: [
    { name: 'scrollHeight', type: 'number', default: '1600', description: 'Height of the scroll zone in pixels. More height = slower horizontal travel.' },
    { name: 'showProgress', type: 'boolean', default: 'true', description: 'Show a progress strip at the bottom.' },
  ],
  controls: [
    { type: 'range', prop: 'scrollHeight', label: 'Scroll height (px)', min: 800, max: 4000, step: 200, default: 1600 },
    { type: 'boolean', prop: 'showProgress', label: 'Show progress', default: true },
  ],
  usage: `'use client'

import { HorizontalScroll } from '@/components/ui/horizontal-scroll'

export function Example() {
  return (
    <HorizontalScroll scrollHeight={2000}>
      {['First', 'Second', 'Third', 'Fourth'].map((label) => (
        <div key={label} className="flex h-64 w-80 shrink-0 items-center justify-center rounded-2xl bg-neutral-100">
          {label}
        </div>
      ))}
    </HorizontalScroll>
  )
}`,
  related: ['velocity-marquee', 'scroll-reveal', 'stacking-cards'],
}
