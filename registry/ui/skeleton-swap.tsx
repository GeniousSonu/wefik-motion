'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-skeleton-swap-style'
const CSS = `
@keyframes wefik-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.wefik-skel {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: wefik-shimmer 1.6s ease-in-out infinite;
  border-radius: 0.375rem;
}
.dark .wefik-skel {
  background: linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%);
  background-size: 200% 100%;
}
.wefik-skel-wrap { position: relative; display: grid; }
.wefik-skel-wrap > * { grid-area: 1/1; }
.wefik-skel-layer {
  opacity: 1; transition: opacity 0.3s;
}
.wefik-skel-layer[data-hidden="true"] { opacity: 0; pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .wefik-skel { animation: none; }
  .wefik-skel-layer { transition: none; }
}
`

export interface SkeletonLineProps {
  width?: string
  height?: string
  className?: string
}

/** A single shimmer bar. Use these to build up a skeleton layout. */
export function SkeletonLine({ width = '100%', height = '1rem', className }: SkeletonLineProps) {
  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])
  return <span className={cn('wefik-skel block', className)} style={{ width, height }} aria-hidden="true" />
}

export type SkeletonSwapProps = {
  /** Whether real content is ready to show. */
  ready: boolean
  /** The skeleton to show while loading. */
  skeleton: React.ReactNode
  /** The real content to fade in. */
  children: React.ReactNode
  className?: string
}

/** Fades from skeleton to real content without layout shift — both layers share the same grid cell. */
export function SkeletonSwap({ ready, skeleton, children, className }: SkeletonSwapProps) {
  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  return (
    <div className={cn('wefik-skel-wrap', className)} data-slot="skeleton-swap">
      <div className="wefik-skel-layer" data-hidden={ready ? 'true' : undefined} aria-hidden={ready}>
        {skeleton}
      </div>
      <div className="wefik-skel-layer" data-hidden={!ready ? 'true' : undefined} aria-hidden={!ready}>
        {children}
      </div>
    </div>
  )
}
