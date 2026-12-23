import type { ComponentMeta } from '../types'

export const velocityMarquee: ComponentMeta = {
  name: 'velocity-marquee',
  title: 'Velocity Marquee',
  description: 'A marquee whose speed and skew answer scroll speed - faster scrolling speeds it up and tilts it.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  tags: ['marquee', 'scroll velocity', 'ticker', 'infinite scroll text', 'skew marquee', 'momentum marquee'],
  about: {
    use: 'A section break between two content areas - testimonials, logos, feature names - where a plain static marquee would read as filler. The velocity response makes the page feel physically connected and gives idle scrollers a moment of delight. Keep the content short and repetitive so the skew is obvious on fast scrolls.',
    how: 'A single rAF loop drives a translateX on a flex row of four copies of the children. Each frame, WASP\'s scroll velocity measurement is multiplied by the velocityFactor and added to the base speed. The skew lerps toward a capped target derived from the same velocity, then springs back to zero. All motion stops when the element is not in the viewport.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll', 'use-wasp'],
  files: [{ path: 'registry/ui/velocity-marquee.tsx', type: 'registry:ui' }],
  props: [
    { name: 'baseSpeed', type: 'number', default: '60', description: 'Base speed in pixels per second when scroll velocity is zero.' },
    { name: 'velocityFactor', type: 'number', default: '0.08', description: 'How much scroll velocity multiplies the speed.' },
    { name: 'direction', type: "'left' | 'right'", default: "'left'", description: 'Scroll direction.' },
    { name: 'copies', type: 'number', default: '4', description: 'Number of copies to tile for seamless looping.' },
  ],
  controls: [
    { type: 'range', prop: 'baseSpeed', label: 'Base speed (px/s)', min: 20, max: 200, step: 10, default: 60 },
    { type: 'range', prop: 'velocityFactor', label: 'Velocity factor', min: 0, max: 0.3, step: 0.01, default: 0.08 },
    { type: 'select', prop: 'direction', label: 'Direction', options: ['left', 'right'], default: 'left' },
  ],
  usage: `'use client'

import { VelocityMarquee } from '@/components/ui/velocity-marquee'

export function Example() {
  const items = ['Motion', 'Precision', 'Craft', 'Detail', 'Restraint']
  return (
    <VelocityMarquee baseSpeed={80} className="py-6">
      {items.map((item) => (
        <span key={item} className="mx-8 text-2xl font-light text-neutral-400">
          {item} ·
        </span>
      ))}
    </VelocityMarquee>
  )
}`,
  related: ['horizontal-scroll', 'scroll-reveal', 'scroll-progress'],
}
