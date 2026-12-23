import type { ComponentMeta } from '../types'

export const pageTransition: ComponentMeta = {
  name: 'page-transition',
  title: 'Page Transition',
  description: 'A button or link wrapper that triggers a WASP page transition with any look - fade, slide, lift, zoom, wipe, iris, diagonal, or shutter.',
  category: 'transitions',
  addedIn: '0.4.0',
  tags: ['page transition', 'view transition', 'navigation transition', 'route transition', 'animated navigation', 'iris transition'],
  about: {
    use: 'Wrap any navigation action - a button, a link, a card click - in PageTransition to get a polished look with zero routing setup. The `iris` look opens from the click point, which is dramatic for primary actions. `slide` works well for lateral navigation. `fade` and `zoom` are the least disruptive for secondary actions.',
    how: 'Uses WASP\'s `pageTransition`, which wraps the browser\'s `document.startViewTransition` API. The transition is captured at the click site and plays before the content changes. Falls back gracefully in Safari < 18 and reduced-motion environments.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp-page'],
  files: [{ path: 'registry/ui/page-transition.tsx', type: 'registry:ui' }],
  props: [
    { name: 'look', type: "'fade' | 'slide' | 'lift' | 'zoom' | 'wipe' | 'iris' | 'diagonal' | 'shutter'", default: "'fade'", description: 'The transition look to use.' },
    { name: 'duration', type: 'number', default: '0.7', description: 'Duration in seconds.' },
    { name: 'onNavigate', type: '(from: { x: number; y: number }) => void | Promise<void>', description: 'Called inside the transition. Push your route or update state here.' },
    { name: 'asLink', type: 'boolean', default: 'false', description: 'Render as an anchor tag instead of a button.' },
    { name: 'href', type: 'string', description: 'href for the anchor tag when asLink is true.' },
  ],
  controls: [
    { type: 'select', prop: 'look', label: 'Look', options: ['fade', 'slide', 'lift', 'zoom', 'wipe', 'iris', 'diagonal', 'shutter'], default: 'fade' },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.3, max: 1.5, step: 0.05, default: 0.7 },
  ],
  usage: `'use client'

import { useState } from 'react'
import { PageTransition } from '@/components/ui/page-transition'

export function Example() {
  const [page, setPage] = useState('Menu')

  // Whatever changes the page goes in onNavigate. With a router, that is its push function.
  return (
    <main>
      <h1>{page}</h1>
      <PageTransition look="iris" onNavigate={() => setPage(page === 'Menu' ? 'Find us' : 'Menu')}>
        Go to the other page
      </PageTransition>
    </main>
  )
}`,
  related: ['theme-wipe', 'route-progress', 'view-switch'],
}
