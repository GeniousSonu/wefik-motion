'use client'

import { useRef, useState, useCallback } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-compare { position: relative; overflow: hidden; touch-action: pan-y; border-radius: var(--compare-radius, 0px); user-select: none; }
.wefik-compare:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-compare-after { position: absolute; inset: 0; overflow: hidden; }
.wefik-compare[data-orientation="horizontal"] .wefik-compare-after { clip-path: inset(0 0 0 var(--pos, 50%)); }
.wefik-compare[data-orientation="vertical"] .wefik-compare-after { clip-path: inset(var(--pos, 50%) 0 0 0); }
.wefik-compare img, .wefik-compare-after img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wefik-compare-track { position: absolute; display: flex; align-items: center; justify-content: center; }
.wefik-compare[data-orientation="horizontal"] .wefik-compare-track { top: 0; bottom: 0; left: var(--pos, 50%); transform: translateX(-50%); flex-direction: column; }
.wefik-compare[data-orientation="vertical"] .wefik-compare-track { left: 0; right: 0; top: var(--pos, 50%); transform: translateY(-50%); flex-direction: row; }
.wefik-compare-line { background: rgba(255,255,255,0.75); flex: 1; min-width: 1px; min-height: 1px; }
.wefik-compare[data-orientation="horizontal"] .wefik-compare-line { width: 2px; height: 100%; }
.wefik-compare[data-orientation="vertical"] .wefik-compare-line { height: 2px; width: 100%; }
.wefik-compare-handle { flex: none; width: 40px; height: 40px; border-radius: 50%; background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; gap: 2px; cursor: ew-resize; color: #333; transition: transform 0.15s ease; }
.wefik-compare[data-orientation="vertical"] .wefik-compare-handle { cursor: ns-resize; }
.wefik-compare-handle:hover { transform: scale(1.08); }
.wefik-compare-label { position: absolute; bottom: 10px; padding: 3px 10px; border-radius: 4px; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.04em; background: rgba(0,0,0,0.5); color: #fff; pointer-events: none; }
.wefik-compare-label-before { left: 10px; }
.wefik-compare-label-after { right: 10px; }
@media (prefers-reduced-motion: reduce) { .wefik-compare-handle { transition: none; } }
`

const ChevronLeft = () => (
  <svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 1 1 7l5 6" />
  </svg>
)
const ChevronRight = () => (
  <svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 1l5 6-5 6" />
  </svg>
)
const ChevronUp = () => (
  <svg width="14" height="8" viewBox="0 0 14 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 6 7 1l6 5" />
  </svg>
)
const ChevronDown = () => (
  <svg width="14" height="8" viewBox="0 0 14 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 1l6 5 6-5" />
  </svg>
)

export type CompareSliderProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** URL of the before image. */
  before: string
  /** URL of the after image. */
  after: string
  /** Alt text for the pair. */
  alt?: string
  /** Label shown over the before image. */
  beforeLabel?: string
  /** Label shown over the after image. */
  afterLabel?: string
  /** Starting position, 0–1. */
  defaultValue?: number
  /** Corner radius in px. */
  radius?: number
  /** Slide direction. */
  orientation?: 'horizontal' | 'vertical'
}

export function CompareSlider({
  before,
  after,
  alt = '',
  beforeLabel,
  afterLabel,
  defaultValue = 0.5,
  radius = 0,
  orientation = 'horizontal',
  className,
  style,
  onKeyDown,
  ...props
}: CompareSliderProps) {
  const root = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState(defaultValue)
  const dragging = useRef(false)

  const getPos = useCallback(
    (event: { clientX: number; clientY: number }) => {
      const el = root.current
      if (!el) return 0
      const rect = el.getBoundingClientRect()
      if (orientation === 'horizontal') return Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
      return Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
    },
    [orientation],
  )

  return (
    <>
      <style href="wefik-compare-slider" precedence="default">{css}</style>
      <div
        {...props}
        ref={root}
        data-slot="compare-slider"
        data-orientation={orientation}
        role="slider"
        aria-label={`${beforeLabel ?? 'Before'} / ${afterLabel ?? 'After'} comparison. Use arrow keys to adjust.`}
        aria-valuenow={Math.round(value * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        className={cn('wefik-compare', className)}
        style={{ '--pos': `${value * 100}%`, '--compare-radius': `${radius}px`, ...style } as React.CSSProperties}
        onPointerDown={(e) => {
          props.onPointerDown?.(e)
          dragging.current = true
          setValue(getPos(e))
          root.current?.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => { props.onPointerMove?.(e); if (dragging.current) setValue(getPos(e)) }}
        onPointerUp={(e) => { props.onPointerUp?.(e); dragging.current = false }}
        onPointerCancel={(e) => { props.onPointerCancel?.(e); dragging.current = false }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.02
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setValue((v) => Math.max(0, v - step)) }
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setValue((v) => Math.min(1, v + step)) }
          if (e.key === 'Home') { e.preventDefault(); setValue(0) }
          if (e.key === 'End') { e.preventDefault(); setValue(1) }
          onKeyDown?.(e)
        }}
      >
        {/* Before image (always visible) */}
        <img src={before} alt={alt} />
        {beforeLabel && <span className="wefik-compare-label wefik-compare-label-before">{beforeLabel}</span>}
        {/* After image clipped to the other half */}
        <div className="wefik-compare-after" aria-hidden="true">
          <img src={after} alt="" />
          {afterLabel && <span className="wefik-compare-label wefik-compare-label-after">{afterLabel}</span>}
        </div>
        {/* Handle */}
        <div className="wefik-compare-track" aria-hidden="true">
          <div className="wefik-compare-line" />
          <div className="wefik-compare-handle">
            {orientation === 'horizontal' ? <><ChevronLeft /><ChevronRight /></> : <><ChevronUp /><ChevronDown /></>}
          </div>
          <div className="wefik-compare-line" />
        </div>
      </div>
    </>
  )
}
