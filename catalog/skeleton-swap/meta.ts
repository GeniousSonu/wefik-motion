import type { ComponentMeta } from '../types'

export const skeletonSwap: ComponentMeta = {
  name: 'skeleton-swap',
  title: 'Skeleton Swap',
  description: 'A shimmer skeleton that fades over to real content without a layout jump ; both layers stack in one grid cell.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['skeleton', 'loading', 'shimmer', 'placeholder', 'fade', 'content swap', 'layout'],
  about: {
    use: 'Use whenever content loads asynchronously and a blank space or spinner would cause layout shift. The skeleton should match the real content\'s shape closely so the transition feels seamless. Do not use for instant loads ; the skeleton adds visual noise if content arrives in under 300 ms.',
    how: 'The skeleton and real content layers share one CSS grid cell (`grid-area: 1/1`), so they overlap exactly. The layer switching is a simple opacity fade driven by the `ready` prop. The shimmer is a CSS background-position animation. `SkeletonLine` is a helper for building shapes.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/skeleton-swap.tsx', type: 'registry:ui' }],
  props: [
    { name: 'ready', type: 'boolean', description: 'When true, fades from skeleton to real content.' },
    { name: 'skeleton', type: 'React.ReactNode', description: 'The placeholder to show while loading.' },
    { name: 'children', type: 'React.ReactNode', description: 'Real content to reveal.' },
  ],
  controls: [
    { type: 'boolean', prop: 'ready', label: 'Content ready', default: false },
  ],
  usage: `'use client'
import { useState, useEffect } from 'react'
import { SkeletonSwap, SkeletonLine } from '@/components/ui/skeleton-swap'

export function Example() {
  const [ready, setReady] = useState(false)
  useEffect(() => { const t = setTimeout(() => setReady(true), 2000); return () => clearTimeout(t) }, [])
  return (
    <SkeletonSwap
      ready={ready}
      skeleton={<div className="space-y-2"><SkeletonLine height="1.25rem" width="60%" /><SkeletonLine /></div>}
    >
      <div>
        <h3 className="font-semibold">Content loaded</h3>
        <p className="text-sm text-neutral-500">The real content is now visible.</p>
      </div>
    </SkeletonSwap>
  )
}`,
  related: ['progress-steps', 'confetti-tick', 'upload-zone'],
}
