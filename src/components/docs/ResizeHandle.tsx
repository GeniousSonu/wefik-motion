'use client'

import { useEffect, useRef, useState } from 'react'

/** The narrowest a preview can be dragged to, in pixels. */
export const MIN_PREVIEW_WIDTH = 320

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

export interface PreviewBounds {
  /** The width the preview shows at now, in pixels. */
  width: number
  /** The widest it can go: all the room there is. */
  max: number
}

/**
 * A grip just outside the right edge of a preview that is anchored to the left. It is placed by its parent and takes no room of its own,
 * so the preview keeps its size whether the grip is there or not. It is left out on small screens, where there is no room beside the card.
 * Dragging it moves the edge with the pointer, pixel for pixel; the arrow keys, Home and End work too.
 */
export function ResizeHandle({ bounds, onResize, onDragChange, className = '', style }: { bounds: () => PreviewBounds; onResize: (width: number, max: number) => void; onDragChange?: (dragging: boolean) => void; className?: string; style?: React.CSSProperties }) {
  const [dragging, setDragging] = useState(false)
  const [now, setNow] = useState<PreviewBounds | null>(null)
  const stop = useRef<(() => void) | null>(null)
  // The latest callback, so a drag that outlives a re-render never calls a stale one.
  const resize = useRef(onResize)
  const dragChange = useRef(onDragChange)
  useEffect(() => {
    resize.current = onResize
    dragChange.current = onDragChange
  })
  // A separator that can be focused must say where it stands from the start, not only after the first move.
  useEffect(() => {
    const measure = () => setNow((current) => current ?? bounds())
    measure()
  }, [bounds])
  // Nothing ends the drag when the handle unmounts: a drag that starts on the live component carries on into the frame that replaces it.
  // The pointer going up ends it.

  const apply = (width: number, max: number) => {
    const next = Math.round(clamp(width, Math.min(MIN_PREVIEW_WIDTH, max), max))
    setNow({ width: next, max })
    resize.current(next, max)
  }

  // The drag listens on the window, not the handle: switching from the live component to a frame replaces the handle mid-drag.
  const begin = (event: React.PointerEvent) => {
    if (event.button !== 0) return
    event.preventDefault()
    stop.current?.()
    const { width, max } = bounds()
    const x = event.clientX
    const move = (moved: PointerEvent) => apply(width + (moved.clientX - x), max)
    const end = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      document.documentElement.classList.remove('resizing')
      stop.current = null
      setDragging(false)
      dragChange.current?.(false)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    // A frame under the pointer would otherwise swallow the moves.
    document.documentElement.classList.add('resizing')
    stop.current = end
    setDragging(true)
    dragChange.current?.(true)
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Drag to resize preview"
      aria-valuemin={MIN_PREVIEW_WIDTH}
      aria-valuemax={now?.max}
      aria-valuenow={now?.width}
      // Until it has measured itself it has no value to report, so it cannot be focused yet.
      tabIndex={now ? 0 : undefined}
      data-dragging={dragging || undefined}
      className={`group absolute inset-y-0 z-10 hidden w-6 cursor-ew-resize touch-none items-center justify-center outline-none md:flex ${className}`}
      style={style}
      onPointerDown={begin}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 64 : 16
        const { width, max } = bounds()
        const next = event.key === 'ArrowLeft' ? width - step : event.key === 'ArrowRight' ? width + step : event.key === 'Home' ? MIN_PREVIEW_WIDTH : event.key === 'End' ? max : null
        if (next === null) return
        event.preventDefault()
        apply(next, max)
      }}
    >
      <span aria-hidden="true" className="grid h-12 w-2 place-items-center rounded-full bg-muted/35 text-fg/60 transition-colors group-hover:bg-muted group-hover:text-bg group-focus-visible:bg-fg group-focus-visible:text-bg group-focus-visible:ring-2 group-focus-visible:ring-accent group-data-dragging:bg-fg group-data-dragging:text-bg">
        <svg viewBox="0 0 4 10" className="h-2.5 w-1" fill="currentColor">
          {[1, 5, 9].map((y) => (
            <g key={y}>
              <circle cx="0.8" cy={y} r="0.7" />
              <circle cx="3.2" cy={y} r="0.7" />
            </g>
          ))}
        </svg>
      </span>
    </div>
  )
}
