'use client'

import { useEffect, useImperativeHandle, useRef, forwardRef, type ReactNode } from 'react'
import { smoothScroll, type SmoothScroll as SmoothScrollHandle } from '@/lib/wefik/wasp-scroll'
import { scope } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type { SmoothScroll as SmoothScrollHandle } from '@/lib/wefik/wasp-scroll'

export type SmoothScrollProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** How closely the scroll follows the wheel, 0.02 (syrupy) to 1 (instant). */
  lerp?: number
  /** Pixels per wheel notch. */
  wheel?: number
  /** Intercept hash links and glide to them. */
  anchors?: boolean
  /** Space above an anchor for a fixed header, in pixels. */
  offset?: number
  /**
   * When true the component scrolls the whole page. When false it scrolls
   * the div itself (overflow-y: auto is set automatically).
   */
  scrollPage?: boolean
  children: ReactNode
}

/**
 * Wraps content in WASP smoothScroll. Pass `scrollPage` to ease the whole window,
 * or drop it inside any container to ease that box. The ref exposes `scrollTo`.
 */
export const SmoothScroll = forwardRef<SmoothScrollHandle, SmoothScrollProps>(
  ({ lerp = 0.12, wheel = 1, anchors = true, offset = 0, scrollPage = true, className, children, ...props }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const handleRef = useRef<SmoothScrollHandle | null>(null)

    useImperativeHandle(ref, () => ({
      scrollTo: (...args) => handleRef.current?.scrollTo(...args),
      pause: () => handleRef.current?.pause(),
      resume: () => handleRef.current?.resume(),
      stop: () => handleRef.current?.stop(),
    }))

    useEffect(() => {
      const container = containerRef.current
      if (!container) return

      const scroller = scrollPage ? window : container

      const s = scope(() => {
        const handle = smoothScroll({ scroller, lerp, wheel, anchors, offset })
        handleRef.current = handle
      }, document)

      return () => {
        handleRef.current = null
        s.revert()
      }
    }, [lerp, wheel, anchors, offset, scrollPage])

    return (
      <div
        {...props}
        ref={containerRef}
        data-slot="smooth-scroll"
        className={cn(!scrollPage && 'overflow-y-auto', className)}
      >
        {children}
      </div>
    )
  },
)

SmoothScroll.displayName = 'SmoothScroll'
