'use client'

import { useEffect, useRef } from 'react'
import { animate, prefersReducedMotion } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type RouteProgressProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Whether the route is currently loading. Drive this from your router's loading state. */
  loading?: boolean
  /** Bar colour. */
  color?: string
  /** Bar height in px. */
  height?: number
  /** z-index. */
  zIndex?: number
}

/**
 * A slim top-of-page progress bar that trickles forward while `loading` is true,
 * then completes and fades out. Driven entirely by the `loading` prop.
 */
export function RouteProgress({
  loading = false,
  color = 'var(--color-primary, hsl(221 83% 53%))',
  height = 2,
  zIndex = 9999,
  className,
  style,
  ...props
}: RouteProgressProps) {
  const barRef = useRef<HTMLDivElement | null>(null)
  const trickleRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const progressRef = useRef(0)
  const mountedRef = useRef(false)

  function setWidth(bar: HTMLDivElement, p: number) {
    bar.style.transform = `scaleX(${p})`
  }

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return

    if (loading) {
      // Start visible at 5%
      bar.style.opacity = '1'
      progressRef.current = 0.05
      setWidth(bar, progressRef.current)

      // Trickle toward ~92% while loading
      trickleRef.current = setInterval(() => {
        if (!mountedRef.current) return
        const p = progressRef.current
        // Decelerate as we approach the asymptote
        const inc = (1 - p) * 0.1 * Math.random()
        progressRef.current = Math.min(p + inc, 0.92)
        setWidth(bar, progressRef.current)
      }, 400)
    } else if (progressRef.current > 0) {
      // Complete
      if (trickleRef.current) clearInterval(trickleRef.current)
      progressRef.current = 1
      setWidth(bar, 1)

      if (!prefersReducedMotion()) {
        animate(bar, { opacity: [1, 0] }, { delay: 0.3, duration: 0.4, ease: 'inOut' })
      } else {
        setTimeout(() => { if (bar) bar.style.opacity = '0' }, 400)
      }
      progressRef.current = 0
    }

    return () => {
      if (trickleRef.current) clearInterval(trickleRef.current)
    }
  }, [loading])

  return (
    <div
      {...props}
      data-slot="route-progress"
      className={cn('pointer-events-none fixed left-0 top-0 w-full', className)}
      style={{ zIndex, ...style }}
    >
      <div
        ref={barRef}
        style={{
          height,
          background: color,
          transformOrigin: 'left center',
          transform: 'scaleX(0)',
          opacity: 0,
          willChange: 'transform, opacity',
          transition: 'transform 0.2s linear',
        }}
      />
    </div>
  )
}
