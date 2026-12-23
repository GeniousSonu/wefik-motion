'use client'

import { type ReactNode, useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { cn } from '@/lib/utils'

export type HorizontalScrollProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Height of the pinned scroll zone in pixels (more = slower scroll through). */
  scrollHeight?: number
  /** Show a progress indicator strip. */
  showProgress?: boolean
  children: ReactNode
}

/**
 * Vertical scrolling moves a horizontal row sideways.
 * The outer div is as tall as `scrollHeight`; the inner row is pinned and translates horizontally.
 */
export function HorizontalScroll({
  scrollHeight = 1600,
  showProgress = true,
  className,
  style,
  children,
  ...props
}: HorizontalScrollProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  const root = useWasp<HTMLDivElement>(
    (el) => {
      const track = trackRef.current
      if (!track) return

      // Measure total horizontal travel needed
      const getTravel = () => track.scrollWidth - track.clientWidth

      onScroll({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onUpdate({ progress }) {
          const travel = getTravel()
          track.style.transform = `translateX(${-progress * travel}px)`
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${progress})`
          }
        },
      })
    },
    [scrollHeight],
  )

  return (
    <div
      {...props}
      ref={root}
      data-slot="horizontal-scroll"
      className={cn('relative', className)}
      style={{ height: scrollHeight, ...style }}
    >
      {/* sticky viewport */}
      <div className="sticky top-0 h-screen overflow-hidden" style={{ maxHeight: '100vh' }}>
        <div
          ref={trackRef}
          className="flex h-full items-center gap-6 will-change-transform"
          style={{ width: 'max-content', padding: '0 2rem' }}
        >
          {children}
        </div>

        {showProgress && (
          <div className="absolute bottom-0 left-0 w-full" style={{ height: 2, background: 'var(--border, #e4e4e7)' }}>
            <div
              ref={progressRef}
              className="h-full origin-left bg-neutral-900 dark:bg-white"
              style={{ transform: 'scaleX(0)', willChange: 'transform' }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
