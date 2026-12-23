'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type BlueprintGridProps = React.ComponentProps<'div'> & {
  /** Background colour. */
  background?: string
  /** Colour of the grid. The fine lines are the same colour, fainter. */
  lineColor?: string
  /** Colour of the crosshair and the coordinates. */
  accentColor?: string
  /** Pixels between the strong lines. */
  gap?: number
  /** How many fine squares fit between two strong lines. */
  divisions?: number
  /** Two lines that follow the mouse. */
  crosshair?: boolean
  /** The position of the mouse, in pixels, beside the crosshair. */
  showCoords?: boolean
}

/** Drawing paper with a crosshair that reads out where the mouse is. */
export function BlueprintGrid({ background, lineColor, accentColor, gap = 48, divisions = 4, crosshair = true, showCoords = true, className, style, children, ...props }: BlueprintGridProps) {
  const root = useRef<HTMLDivElement>(null)
  const across = useRef<HTMLSpanElement>(null)
  const down = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  // Written straight to the elements: rendering on every move of the mouse would be wasted work.
  useEffect(() => {
    const element = root.current
    if (!element || !(crosshair || showCoords)) return
    const parts = [across.current, down.current, label.current]
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const box = element.getBoundingClientRect()
      const [x, y] = [event.clientX - box.left, event.clientY - box.top]
      for (const part of parts) if (part) part.style.opacity = '1'
      if (across.current) across.current.style.transform = `translateY(${y}px)`
      if (down.current) down.current.style.transform = `translateX(${x}px)`
      if (label.current) {
        label.current.textContent = `${Math.round(x)}, ${Math.round(y)}`
        // Changes sides near the edges, so it is never cut off.
        label.current.style.transform = `translate(${x}px, ${y}px) translate(${x > box.width - 110 ? 'calc(-100% - 10px)' : '10px'}, ${y > box.height - 40 ? 'calc(-100% - 8px)' : '8px'})`
      }
    }
    const leave = () => {
      for (const part of parts) if (part) part.style.opacity = '0'
    }
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', leave)
    return () => {
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', leave)
    }
  }, [crosshair, showCoords])

  const line = lineColor || 'var(--blueprint-line)'
  const faint = `color-mix(in srgb, ${line} 45%, transparent)`
  const fine = gap / Math.max(1, Math.round(divisions))
  const hair = { background: accentColor || 'var(--blueprint-accent)' }

  return (
    <div
      {...props}
      ref={root}
      data-slot="blueprint-grid"
      className={cn('relative isolate overflow-hidden bg-[#eef4fb] text-[#12305c] [--blueprint-accent:#0b63ce] [--blueprint-line:#2b62ab59] dark:bg-[#071a30] dark:text-[#d6e6fb] dark:[--blueprint-accent:#7dd3fc] dark:[--blueprint-line:#7fb0ea59]', className)}
      style={{ ...(background && { background }), ...style }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px), linear-gradient(${faint} 1px, transparent 1px), linear-gradient(90deg, ${faint} 1px, transparent 1px)`,
          backgroundSize: `${gap}px ${gap}px, ${gap}px ${gap}px, ${fine}px ${fine}px, ${fine}px ${fine}px`,
        }}
      />
      {crosshair && (
        <>
          <span ref={across} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-200" style={hair} />
          <span ref={down} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-px opacity-0 transition-opacity duration-200" style={hair} />
        </>
      )}
      {showCoords && <span ref={label} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 font-mono text-xs whitespace-nowrap tabular-nums opacity-0 transition-opacity duration-200" style={{ color: hair.background }} />}
      {children}
    </div>
  )
}
