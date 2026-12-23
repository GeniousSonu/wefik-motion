'use client'

import { useEffect, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { cn } from '@/lib/utils'

export type CrosshairCursorProps = React.ComponentProps<'div'> & {
  /** Line colour. */
  color?: string
  /** Line thickness in pixels. */
  thickness?: number
  /** Show x,y coordinate label near the cursor. */
  showCoords?: boolean
  /** Dash pattern [dash, gap]. Empty = solid. */
  dash?: [number, number]
}

export function CrosshairCursor({
  color,
  thickness = 1,
  showCoords = true,
  dash,
  className,
  style,
  children,
  ...props
}: CrosshairCursorProps) {
  const fine = useFinePointer()
  const host = useRef<HTMLDivElement>(null)
  const hLine = useRef<HTMLDivElement>(null)
  const vLine = useRef<HTMLDivElement>(null)
  const coords = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return

    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const x = e.clientX - box.left
      const y = e.clientY - box.top

      if (hLine.current) hLine.current.style.transform = `translateY(${y}px)`
      if (vLine.current) vLine.current.style.transform = `translateX(${x}px)`
      if (showCoords && coords.current) {
        coords.current.textContent = `${Math.round(x)}, ${Math.round(y)}`
        coords.current.style.transform = `translate(${x + 14}px, ${y - 20}px)`
      }
    }

    const onLeave = () => {
      if (hLine.current) hLine.current.style.opacity = '0'
      if (vLine.current) vLine.current.style.opacity = '0'
      if (coords.current) coords.current.style.opacity = '0'
    }

    const onEnter = () => {
      if (hLine.current) hLine.current.style.opacity = '1'
      if (vLine.current) vLine.current.style.opacity = '1'
      if (showCoords && coords.current) coords.current.style.opacity = '1'
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointerenter', onEnter)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerenter', onEnter)
    }
  }, [showCoords])

  const dashStr = dash ? `${dash[0]}px ${dash[1]}px` : undefined

  return (
    <div
      {...props}
      ref={host}
      style={{ cursor: fine ? 'crosshair' : undefined, touchAction: 'pan-y', ...style }}
      className={cn('relative overflow-hidden', className)}
    >
      <style href="wefik-crosshair-cursor" precedence="default">{`
.wefik-ch-line {
  position: absolute;
  pointer-events: none;
  will-change: transform;
  transition: opacity 0.1s ease;
  opacity: 0;
}
.wefik-ch-h { top: 0; left: 0; width: 100%; }
.wefik-ch-v { left: 0; top: 0; height: 100%; }
.wefik-ch-coords {
  position: absolute; top: 0; left: 0;
  pointer-events: none; will-change: transform;
  font-size: 0.65rem; font-family: monospace;
  transition: opacity 0.1s ease; opacity: 0;
  white-space: nowrap; line-height: 1;
  padding: 2px 4px; border-radius: 3px;
}
@media (prefers-reduced-motion: reduce) {
  .wefik-ch-line, .wefik-ch-coords { transition: none !important; }
}
`}</style>
      <div
        ref={hLine}
        className="wefik-ch-line wefik-ch-h"
        style={{
          height: `${thickness}px`,
          borderTop: dashStr
            ? `${thickness}px dashed ${color || 'currentColor'}`
            : `${thickness}px solid ${color || 'currentColor'}`,
          borderImage: dashStr
            ? `repeating-linear-gradient(90deg, ${color || 'currentColor'} 0 ${dash![0]}px, transparent 0 ${dash![0] + dash![1]}px) 1`
            : undefined,
          opacity: 0,
          transform: 'translateY(-400px)',
        }}
      />
      <div
        ref={vLine}
        className="wefik-ch-line wefik-ch-v"
        style={{
          width: `${thickness}px`,
          borderLeft: dashStr
            ? `${thickness}px dashed ${color || 'currentColor'}`
            : `${thickness}px solid ${color || 'currentColor'}`,
          opacity: 0,
          transform: 'translateX(-400px)',
        }}
      />
      {showCoords && (
        <div
          ref={coords}
          className="wefik-ch-coords"
          style={{
            color: color || 'currentColor',
            transform: 'translate(-400px, -400px)',
          }}
        />
      )}
      {children}
    </div>
  )
}
