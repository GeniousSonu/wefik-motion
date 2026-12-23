import type { ComponentMeta } from '../types'

export const scrollReveal: ComponentMeta = {
  name: 'scroll-reveal',
  title: 'Scroll Reveal',
  description: 'A wrapper that brings its children in with any WASP entrance preset when they enter the viewport, with optional stagger.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  tags: ['scroll animation', 'reveal on scroll', 'entrance animation', 'stagger reveal', 'fade in on scroll', 'intersection observer'],
  about: {
    use: 'Wrap any group of elements - cards, feature rows, testimonials - to have them appear on scroll with a consistent entrance. The stagger option gives each child its own delay, which reads naturally for lists. Leave `once` on for content that should not vanish when the reader scrolls back up. Turn it off for parallax-style pages.',
    how: 'WASP onScroll triggers a pre-built animation (from the enter preset library) when the wrapper crosses 88% down the viewport. The animation is paused until that moment, then plays. Stagger uses WASP\'s own stagger function to offset each child. WASP handles reduced motion by jumping to the finished state.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll', 'use-wasp'],
  files: [{ path: 'registry/ui/scroll-reveal.tsx', type: 'registry:ui' }],
  props: [
    { name: 'preset', type: 'PresetName', default: "'rise'", description: 'WASP entrance preset.' },
    { name: 'duration', type: 'number', default: '0.7', description: 'Animation duration in seconds.' },
    { name: 'staggerDelay', type: 'number', default: '0.08', description: 'Stagger delay between children in seconds. Set to 0 to animate all together.' },
    { name: 'once', type: 'boolean', default: 'true', description: 'Play only once; do not reverse when scrolled past.' },
    { name: 'selector', type: 'string', description: 'CSS selector for children to animate (defaults to direct children).' },
  ],
  controls: [
    { type: 'select', prop: 'preset', label: 'Preset', options: ['rise', 'fade', 'drop', 'slideLeft', 'slideRight', 'zoom', 'settle', 'focus', 'swing', 'tilt', 'wipe', 'unveil'], default: 'rise' },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.3, max: 2, step: 0.05, default: 0.7 },
    { type: 'range', prop: 'staggerDelay', label: 'Stagger (s)', min: 0, max: 0.3, step: 0.01, default: 0.08 },
    { type: 'boolean', prop: 'once', label: 'Once', default: true },
  ],
  usage: `'use client'

import { ScrollReveal } from '@/components/ui/scroll-reveal'

export function Example() {
  return (
    <ScrollReveal preset="rise" staggerDelay={0.08}>
      <div className="rounded-xl bg-neutral-100 p-6">Card 1</div>
      <div className="rounded-xl bg-neutral-100 p-6">Card 2</div>
      <div className="rounded-xl bg-neutral-100 p-6">Card 3</div>
    </ScrollReveal>
  )
}`,
  related: ['scroll-progress', 'scroll-fill-text', 'parallax-layers'],
}
