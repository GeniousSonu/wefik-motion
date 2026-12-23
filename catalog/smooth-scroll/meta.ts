import type { ComponentMeta } from '../types'

export const smoothScroll: ComponentMeta = {
  name: 'smooth-scroll',
  title: 'Smooth Scroll',
  description: 'Wraps WASP smoothScroll for a page or a box, with anchor-link gliding and an imperative scrollTo handle.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  tags: ['smooth scroll', 'eased scroll', 'anchor links', 'scroll to', 'momentum scroll', 'lerp scroll'],
  about: {
    use: 'Use it when the page\'s own scrolling feels abrupt and you want a consistent, unhurried glide. It works equally as a page wrapper or as an overflow container for a panel. Avoid it in cases where native scroll speed is part of the product feel - a game HUD, a code editor - or where other elements depend on the exact scroll position, since the visual position lags the real one slightly.',
    how: 'WASP smoothScroll intercepts wheel events and replaces them with a lerp-driven frame loop, while still moving the real scrollbar so sticky positioning, keyboard navigation and screen readers keep working. Touch scrolling is left to the device. The ref exposes scrollTo for programmatic navigation. Reduced motion turns easing off and scrolls immediately.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll'],
  files: [{ path: 'registry/ui/smooth-scroll.tsx', type: 'registry:ui' }],
  props: [
    { name: 'lerp', type: 'number', default: '0.12', description: 'How closely the scroll follows the wheel, 0.02 (syrupy) to 1 (instant).' },
    { name: 'wheel', type: 'number', default: '1', description: 'Pixels per wheel notch.' },
    { name: 'anchors', type: 'boolean', default: 'true', description: 'Intercept hash links and glide to them.' },
    { name: 'offset', type: 'number', default: '0', description: 'Space above an anchor for a fixed header, in pixels.' },
    { name: 'scrollPage', type: 'boolean', default: 'true', description: 'When true eases the whole window; when false eases the wrapper div.' },
  ],
  controls: [
    { type: 'range', prop: 'lerp', label: 'Lerp (0=slow, 1=instant)', min: 0.02, max: 1, step: 0.01, default: 0.12 },
    { type: 'range', prop: 'wheel', label: 'Wheel multiplier', min: 0.5, max: 3, step: 0.1, default: 1 },
    { type: 'boolean', prop: 'anchors', label: 'Anchor links', default: true },
  ],
  usage: `'use client'

import { SmoothScroll, type SmoothScrollHandle } from '@/components/ui/smooth-scroll'
import { useRef } from 'react'

export function Example() {
  const scroll = useRef<SmoothScrollHandle>(null)
  return (
    <SmoothScroll ref={scroll} lerp={0.1}>
      <section id="intro">Introduction</section>
      <section id="features">Features</section>
      <button onClick={() => scroll.current?.scrollTo('#features')}>
        Jump to features
      </button>
    </SmoothScroll>
  )
}`,
  related: ['scroll-spy', 'scroll-progress', 'horizontal-scroll'],
}
