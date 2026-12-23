'use client'

import { useCallback, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-split { display: flex; overflow: hidden; height: 100%; }
.wefik-split[data-dir="vertical"] { flex-direction: column; }
.wefik-split-pane { overflow: auto; min-width: 0; min-height: 0; flex: none; }
.wefik-split-pane[data-grow] { flex: 1 1 0; min-width: 60px; min-height: 60px; }
.wefik-split-sep {
  flex: none; background: color-mix(in srgb, currentColor 10%, transparent);
  position: relative; cursor: col-resize; transition: background 0.15s;
  display: flex; align-items: center; justify-content: center;
  user-select: none;
}
.wefik-split[data-dir="horizontal"] .wefik-split-sep { width: 5px; min-height: 0; cursor: col-resize; }
.wefik-split[data-dir="vertical"] .wefik-split-sep { height: 5px; min-width: 0; cursor: row-resize; }
.wefik-split-sep:hover, .wefik-split-sep:focus-visible { background: color-mix(in srgb, currentColor 22%, transparent); }
.wefik-split-sep:focus-visible { outline: 2px solid #3b82f6; outline-offset: 0; }
.wefik-split-sep-handle {
  width: 3px; height: 24px; border-radius: 999px;
  background: color-mix(in srgb, currentColor 30%, transparent);
  pointer-events: none;
}
.wefik-split[data-dir="vertical"] .wefik-split-sep-handle { width: 24px; height: 3px; }
.wefik-split[data-dragging] * { pointer-events: none; user-select: none; }
`

export type ResizableSplitProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** First pane content. */
  first: React.ReactNode
  /** Second pane content. */
  second: React.ReactNode
  /** Split direction. */
  direction?: 'horizontal' | 'vertical'
  /** Initial size of the first pane as a percentage (0–100). */
  defaultSize?: number
  /** Minimum size of the first pane as a percentage. */
  min?: number
  /** Maximum size of the first pane as a percentage. */
  max?: number
  /** Label for the separator (screen readers). */
  separatorLabel?: string
}

/** Two panes with a draggable, keyboard-accessible separator. */
export function ResizableSplit({
  first,
  second,
  direction = 'horizontal',
  defaultSize = 50,
  min = 15,
  max = 85,
  separatorLabel = 'Resize panels',
  className,
  style,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...props
}: ResizableSplitProps) {
  const [size, setSize] = useState(defaultSize)
  const root = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const clamp = useCallback((v: number) => Math.max(min, Math.min(max, v)), [min, max])

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true
    root.current?.setAttribute('data-dragging', '1')
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }, [])

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e)
    if (!dragging.current || !root.current) return
    const rect = root.current.getBoundingClientRect()
    const pct = direction === 'horizontal'
      ? ((e.clientX - rect.left) / rect.width) * 100
      : ((e.clientY - rect.top) / rect.height) * 100
    setSize(clamp(pct))
  }, [direction, clamp, onPointerMove])

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    onPointerUp?.(e)
    dragging.current = false
    root.current?.removeAttribute('data-dragging')
  }, [onPointerUp])

  const handlePointerCancel = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    onPointerCancel?.(e)
    dragging.current = false
    root.current?.removeAttribute('data-dragging')
  }, [onPointerCancel])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1
    if (direction === 'horizontal') {
      if (e.key === 'ArrowLeft') { e.preventDefault(); setSize((s) => clamp(s - step)) }
      if (e.key === 'ArrowRight') { e.preventDefault(); setSize((s) => clamp(s + step)) }
    } else {
      if (e.key === 'ArrowUp') { e.preventDefault(); setSize((s) => clamp(s - step)) }
      if (e.key === 'ArrowDown') { e.preventDefault(); setSize((s) => clamp(s + step)) }
    }
    if (e.key === 'Home') { e.preventDefault(); setSize(min) }
    if (e.key === 'End') { e.preventDefault(); setSize(max) }
  }

  const isHoriz = direction === 'horizontal'

  return (
    <>
      <style href="wefik-resizable-split" precedence="default">{css}</style>
      <div
        {...props}
        ref={root}
        data-slot="resizable-split"
        data-dir={direction}
        className={cn('wefik-split', className)}
        style={style}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <div
          className="wefik-split-pane"
          style={isHoriz ? { width: `${size}%` } : { height: `${size}%` }}
        >
          {first}
        </div>
        <div
          className="wefik-split-sep"
          role="separator"
          aria-label={separatorLabel}
          aria-valuenow={Math.round(size)}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-orientation={direction === 'horizontal' ? 'vertical' : 'horizontal'}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
        >
          <span className="wefik-split-sep-handle" aria-hidden="true" />
        </div>
        <div className="wefik-split-pane" data-grow>
          {second}
        </div>
      </div>
    </>
  )
}
