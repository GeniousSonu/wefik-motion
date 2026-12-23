'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { animate, prefersReducedMotion } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type PixelStagger = 'random' | 'centre' | 'diagonal'

export type PixelTransitionProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  view: string | number
  children: ReactNode
  /** Number of columns in the grid. */
  cols?: number
  /** Number of rows in the grid. */
  rows?: number
  /** Cell colour. */
  color?: string
  /** Order in which cells are covered. */
  staggerOrder?: PixelStagger
  /** Duration for each cell animation in seconds. */
  duration?: number
  /** Maximum stagger delay across all cells in seconds. */
  maxDelay?: number
}

/**
 * A grid of cells covers and uncovers the content to swap views.
 */
export function PixelTransition({
  view,
  cols = 8,
  rows = 6,
  color = '#171717',
  staggerOrder = 'random',
  duration = 0.2,
  maxDelay = 0.4,
  className,
  style,
  children,
  ...props
}: PixelTransitionProps) {
  const [displayed, setDisplayed] = useState(view)
  const gridRef = useRef<HTMLDivElement | null>(null)
  const busyRef = useRef(false)

  useEffect(() => {
    if (view === displayed || busyRef.current) return

    busyRef.current = true
    const nextView = view
    const grid = gridRef.current
    const dur = prefersReducedMotion() ? 0 : duration

    if (!grid || dur === 0) {
      requestAnimationFrame(() => { setDisplayed(nextView); busyRef.current = false })
      return
    }

    const cells = [...grid.querySelectorAll<HTMLElement>('[data-cell]')]
    const total = cols * rows

    function cellDelay(c: number, r: number): number {
      let idx: number
      if (staggerOrder === 'random') {
        idx = Math.random() * total
      } else if (staggerOrder === 'centre') {
        const cx = (cols - 1) / 2
        const cy = (rows - 1) / 2
        const dist = Math.hypot(c - cx, r - cy)
        const maxDist = Math.hypot(cx, cy)
        idx = (dist / maxDist) * total
      } else {
        idx = (c + r) / (cols + rows - 2) * total
      }
      return (idx / total) * maxDelay
    }

    // Cover — setDisplayed fires inside the last WASP onComplete (not synchronous in effect)
    let coveredCount = 0
    cells.forEach((cell) => {
      const c = Number(cell.dataset.col)
      const r = Number(cell.dataset.row)
      animate(cell, { opacity: [0, 1], transform: ['scale(0)', 'scale(1)'] }, {
        delay: cellDelay(c, r),
        duration: dur,
        ease: 'inOut',
        onComplete: () => {
          coveredCount++
          if (coveredCount < cells.length) return

          // All cells covered — commit in WASP callback
          setDisplayed(nextView)

          // Reveal
          let revealedCount = 0
          cells.forEach((rcell) => {
            const rc = Number(rcell.dataset.col)
            const rr = Number(rcell.dataset.row)
            animate(rcell, { opacity: [1, 0], transform: ['scale(1)', 'scale(0)'] }, {
              delay: 0.03 + cellDelay(rc, rr),
              duration: dur,
              ease: 'inOut',
              onComplete: () => {
                revealedCount++
                if (revealedCount >= cells.length) busyRef.current = false
              },
            })
          })
        },
      })
    })
  }, [view, displayed, cols, rows, staggerOrder, duration, maxDelay])

  return (
    <div
      {...props}
      data-slot="pixel-transition"
      className={cn('relative overflow-hidden', className)}
      style={style}
    >
      {/* cell grid */}
      <div
        ref={gridRef}
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
      >
        {Array.from({ length: rows }).flatMap((_, r) =>
          Array.from({ length: cols }).map((_, c) => (
            <div
              key={`${r}-${c}`}
              data-cell
              data-col={c}
              data-row={r}
              style={{
                background: color,
                opacity: 0,
                willChange: 'opacity, transform',
              }}
            />
          )),
        )}
      </div>

      {filterChildren(children, displayed)}
    </div>
  )
}

export type PixelViewProps = { viewKey: string | number; children: ReactNode }
export function PixelView({ children }: PixelViewProps) {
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
