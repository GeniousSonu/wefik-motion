import type { ComponentMeta } from '../types'

export const quoteWall: ComponentMeta = {
  name: 'quote-wall',
  title: 'Quote Wall',
  description: 'Columns of testimonials drifting upwards at different speeds, paused on hover or focus.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['testimonials', 'reviews', 'social proof', 'marquee vertical', 'scrolling quotes', 'infinite scroll'],
  about: {
    use: 'A dense social-proof block for landing pages, particularly those with many short testimonials. It works best when you have at least eight quotes so the loop is not obvious. All people and roles in the demo content are invented; never use real names, photos, or company names from customers without their permission. Keep quotes under 80 words to stay readable at speed.',
    how: 'Each column duplicates its quotes in a second inner div, so when the first copy scrolls out, the second is already there. Animation is a CSS keyframe that moves the inner div from translateY(0) to translateY(-50%), which is precisely one copy\'s height. Columns share a base duration offset by a fixed number of seconds to visually desynchronise. The animation pauses on hover, focus-within, and when the element is off screen via IntersectionObserver.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/quote-wall.tsx', type: 'registry:ui' }],
  props: [
    { name: 'quotes', type: 'Quote[]', description: 'Array of testimonials. Each has text, author, role, and optional initials.' },
    { name: 'columns', type: 'number', default: '3', description: 'Number of columns to distribute quotes across.' },
    { name: 'height', type: 'number', default: '480', description: 'Height of the visible area in pixels.' },
    { name: 'baseDuration', type: 'number', default: '28', description: 'Base animation duration in seconds; each column varies slightly.' },
  ],
  controls: [
    { type: 'range', prop: 'columns', label: 'Columns', min: 1, max: 4, step: 1, default: 3 },
    { type: 'range', prop: 'height', label: 'Height (px)', min: 240, max: 640, step: 40, default: 480 },
    { type: 'range', prop: 'baseDuration', label: 'Speed (s)', min: 10, max: 60, step: 2, default: 28 },
  ],
  fill: false,
  snippet: {
    children: `quotes={quotes}`,
  },
  usage: `'use client'

import { QuoteWall } from '@/components/ui/quote-wall'

const quotes = [
  { text: 'Shipped our MVP in two weeks instead of two months. The components just work.', author: 'T. Marsh', role: 'Founder' },
  { text: 'The documentation is unusually honest about trade-offs. I appreciate that.', author: 'P. Nkosi', role: 'Staff engineer' },
]

export function Example() {
  return <QuoteWall quotes={quotes} columns={2} height={400} />
}`,
  related: ['border-light-card', 'stat-card', 'logo-marquee'],
}
