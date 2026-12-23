'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { animate, prefersReducedMotion } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type SlatDirection = 'horizontal' | 'vertical'

export type SlatTransitionProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  view: string | number
  children: ReactNode
  /** Number of slats. */
  count?: number
  /** Slat fill colour. */
  color?: string
  /** Duration of each slat's sweep in seconds. */
  duration?: number
  /** Maximum stagger across all slats in seconds. */
  maxDelay?: number
  /** Whether slats sweep horizontally or vertically. */
  direction?: SlatDirection
}

/**
 * Venetian-blind slats sweep across to swap the view.
 */
export function SlatTransition({
  view,
  count = 6,
  color = '#171717',
  duration = 0.35,
  maxDelay = 0.25,
  direction = 'horizontal',
  className,
  style,
  children,
  ...props
}: SlatTransitionProps) {
  const [displayed, setDisplayed] = useState(view)
  const slatsRef = useRef<HTMLDivElement | null>(null)
  const busyRef = useRef(false)

  useEffect(() => {
    if (view === displayed || busyRef.current) return

    busyRef.current = true
    const nextView = view
    const container = slatsRef.current
    const dur = prefersReducedMotion() ? 0 : duration

    if (!container || dur === 0) {
      requestAnimationFrame(() => { setDisplayed(nextView); busyRef.current = false })
      return
    }

    const slats = [...container.querySelectorAll<HTMLElement>('[data-slat]')]
    const isH = direction === 'horizontal'
    const inProp = isH ? 'scaleY' : 'scaleX'

    // Cover — entering
    slats.forEach((slat) => {
      slat.style.transformOrigin = isH ? 'top center' : 'left center'
    })

    let coveredCount = 0
    slats.forEach((slat, i) => {
      animate(slat, { [inProp]: ['0', '1'] }, {
        delay: (i / (slats.length - 1 || 1)) * maxDelay,
        duration: dur,
        ease: 'inOutQuint',
        onComplete: () => {
          coveredCount++
          if (coveredCount < slats.length) return

          // All slats covered — commit in WASP callback (not synchronous in effect)
          setDisplayed(nextView)

          // Reveal phase
          slats.forEach((slat2, j) => {
            slat2.style.transformOrigin = isH ? 'bottom center' : 'right center'
            animate(slat2, { [inProp]: ['1', '0'] }, {
              delay: 0.04 + (j / (slats.length - 1 || 1)) * maxDelay,
              duration: dur,
              ease: 'inOutQuint',
              onComplete: () => {
                if (j >= slats.length - 1) busyRef.current = false
              },
            })
          })
        },
      })
    })
  }, [view, displayed, count, direction, duration, maxDelay])

  const isH = direction === 'horizontal'

  return (
    <div
      {...props}
      data-slot="slat-transition"
      className={cn('relative overflow-hidden', className)}
      style={style}
    >
      {/* slats */}
      <div
        ref={slatsRef}
        className="pointer-events-none absolute inset-0 flex"
        style={{ flexDirection: isH ? 'column' : 'row' }}
        aria-hidden="true"
      >
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            data-slat
            className="flex-1"
            style={{
              background: color,
              transform: isH ? 'scaleY(0)' : 'scaleX(0)',
              transformOrigin: isH ? 'top center' : 'left center',
              willChange: 'transform',
            }}
          />
        ))}
      </div>

      {filterChildren(children, displayed)}
    </div>
  )
}

export type SlatViewProps = { viewKey: string | number; children: ReactNode }
export function SlatView({ children }: SlatViewProps) {
  return <>{children}</>
}

function filterChildren(children: ReactNode, key: string | number): ReactNode {
  const arr = Array.isArray(children) ? children : [children]
  return arr.find((c) => {
    if (c && typeof c === 'object' && 'props' in c) {
      return (c as { props: { viewKey?: string | number } }).props.viewKey === key
    }
    return false
  }) ?? null
}
