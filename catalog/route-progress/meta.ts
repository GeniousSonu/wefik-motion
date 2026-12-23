import type { ComponentMeta } from '../types'

export const routeProgress: ComponentMeta = {
  name: 'route-progress',
  title: 'Route Progress',
  description: 'A slim top-of-page loading bar that trickles while your route is loading and snaps to completion when it finishes.',
  category: 'transitions',
  addedIn: '0.4.0',
  tags: ['loading bar', 'route progress', 'page progress', 'nprogress', 'navigation progress', 'loading indicator'],
  about: {
    use: 'Drop this into a layout component and wire up your router\'s loading state. It is intentionally thin - 2px by default - and stays out of the way while still signalling that something is happening. Use it whenever a route change is slow enough to need feedback, which in practice means anything over 300 ms.',
    how: 'The bar uses a setInterval trickle that moves from 5% toward 92% with a decelerating increment, so it always looks like it is "almost there". When `loading` goes false it snaps to 100%, then fades out. The trickle uses `Math.random()` so no two loads look identical. WASP animates the final fade.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp'],
  files: [{ path: 'registry/ui/route-progress.tsx', type: 'registry:ui' }],
  props: [
    { name: 'loading', type: 'boolean', default: 'false', description: 'Whether the route is currently loading. Drive this from your router.' },
    { name: 'color', type: 'string', default: "'var(--color-primary, hsl(221 83% 53%))'", description: 'Bar colour.' },
    { name: 'height', type: 'number', default: '2', description: 'Bar height in pixels.' },
    { name: 'zIndex', type: 'number', default: '9999', description: 'z-index of the bar container.' },
  ],
  controls: [
    { type: 'range', prop: 'height', label: 'Height (px)', min: 1, max: 6, step: 1, default: 2 },
    { type: 'boolean', prop: 'loading', label: 'Loading', default: false },
  ],
  usage: `'use client'

import { RouteProgress } from '@/components/ui/route-progress'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

export function Example() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)

  // Simplified - real apps hook into router events
  useEffect(() => { setLoading(false) }, [pathname, searchParams])

  return <RouteProgress loading={loading} />
}`,
  related: ['page-transition', 'theme-wipe', 'curtain-transition'],
}
