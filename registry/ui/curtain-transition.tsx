'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { animate, prefersReducedMotion } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type CurtainTransitionProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Keyed view to show. When it changes the curtain transition plays. */
  view: string | number
  children: ReactNode
  /** Number of panels sweeping across. */
  panels?: number
  /** Panel colour. */
  color?: string
  /** Duration of each sweep in seconds. */
  duration?: number
  /** Direction of the sweep. */
  direction?: 'horizontal' | 'vertical'
}

/**
 * Coloured panels sweep across to cover content, the view is swapped behind them, then they leave.
 */
export function CurtainTransition({
  view,
  panels = 5,
  color = '#171717',
  duration = 0.4,
  direction = 'horizontal',
  className,
  style,
  children,
  ...props
}: CurtainTransitionProps) {
  const [displayed, setDisplayed] = useState(view)
  const panelContainerRef = useRef<HTMLDivElement | null>(null)
  const busyRef = useRef(false)
  const queuedRef = useRef<string | number | null>(null)

  useEffect(() => {
    if (view === displayed) return
    if (busyRef.current) {
      queuedRef.current = view
      return
    }

    busyRef.current = true
    queuedRef.current = null
    const nextView = view
    const container = panelContainerRef.current
    const dur = prefersReducedMotion() ? 0 : duration

    if (!container || dur === 0) {
      // Deferred — not synchronous in effect body
      requestAnimationFrame(() => {
        setDisplayed(nextView)
        busyRef.current = false
        if (queuedRef.current !== null) {
          // Will be picked up on re-render
          queuedRef.current = null
        }
      })
      return
    }

    const panEls = [...container.querySelectorAll<HTMLElement>('[data-panel]')]
    const inProp = direction === 'horizontal' ? 'scaleX' : 'scaleY'

    // Cover
    panEls.forEach((p) => {
      p.style.transformOrigin = direction === 'horizontal' ? 'left center' : 'top center'
    })

    let coveredCount = 0
    panEls.forEach((p, i) => {
      animate(p, { [inProp]: ['0', '1'] }, {
        delay: i * dur * 0.1,
        duration: dur,
        ease: 'inOutQuint',
        onComplete: () => {
          coveredCount++
          if (coveredCount < panEls.length) return

          // All panels covered — commit view in WASP callback (not synchronous in effect)
          setDisplayed(nextView)

          // Reveal phase
          panEls.forEach((pp, j) => {
            pp.style.transformOrigin = direction === 'horizontal' ? 'right center' : 'bottom center'
            animate(pp, { [inProp]: ['1', '0'] }, {
              delay: 0.05 + j * dur * 0.1,
              duration: dur,
              ease: 'inOutQuint',
              onComplete: () => {
                if (j < panEls.length - 1) return
                busyRef.current = false
              },
            })
          })
        },
      })
    })
  }, [view, displayed, direction, duration, panels])

  const isH = direction === 'horizontal'

  return (
    <div
      {...props}
      data-slot="curtain-transition"
      className={cn('relative overflow-hidden', className)}
      style={style}
    >
      {/* panel overlay */}
      <div
        ref={panelContainerRef}
        className="pointer-events-none absolute inset-0 flex"
        style={{ flexDirection: isH ? 'row' : 'column' }}
        aria-hidden="true"
      >
        {Array.from({ length: panels }).map((_, i) => (
          <div
            key={i}
            data-panel
            className="flex-1"
            style={{
              background: color,
              transform: isH ? 'scaleX(0)' : 'scaleY(0)',
              transformOrigin: isH ? 'left center' : 'top center',
              willChange: 'transform',
            }}
          />
        ))}
      </div>

      {filterChildren(children, displayed)}
    </div>
  )
}

export type CurtainViewProps = { viewKey: string | number; children: ReactNode }
/** A named view inside CurtainTransition. */
export function CurtainView({ children }: CurtainViewProps) {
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
