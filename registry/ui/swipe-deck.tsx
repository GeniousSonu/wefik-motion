'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-deck { position: relative; touch-action: pan-y; user-select: none; }
.wefik-deck-slot { position: absolute; inset: 0; will-change: transform; transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s; cursor: grab; }
.wefik-deck-slot:active { cursor: grabbing; }
.wefik-deck-slot[data-state="gone-left"] { transform: translateX(-140%) rotate(-18deg); opacity: 0; pointer-events: none; }
.wefik-deck-slot[data-state="gone-right"] { transform: translateX(140%) rotate(18deg); opacity: 0; pointer-events: none; }
.wefik-deck-slot[data-state="behind"] { transform: scale(var(--scale)); }
.wefik-deck-slot[data-active] { z-index: 10; }
.wefik-deck-actions { display: flex; justify-content: center; gap: 20px; }
.wefik-deck-btn { width: 48px; height: 48px; border-radius: 50%; border: 1.5px solid color-mix(in srgb, currentColor 20%, transparent); background: none; cursor: pointer; color: inherit; display: flex; align-items: center; justify-content: center; transition: background 0.15s, transform 0.15s; }
.wefik-deck-btn:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
.wefik-deck-btn:active { transform: scale(0.92); }
.wefik-deck-btn:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-deck-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.wefik-deck-dots { display: flex; gap: 6px; justify-content: center; align-items: center; }
.wefik-deck-dot { width: 6px; height: 6px; border-radius: 50%; background: color-mix(in srgb, currentColor 25%, transparent); transition: background 0.2s, width 0.2s; }
.wefik-deck-dot[data-active] { background: currentColor; width: 18px; border-radius: 3px; }
@media (prefers-reduced-motion: reduce) { .wefik-deck-slot, .wefik-deck-dot, .wefik-deck-btn { transition: none; } }
`

export type SwipeDeckProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** The card contents, in order. */
  items: ReactNode[]
  /** Height of the deck area in pixels. */
  height?: number
  /** Show navigation buttons. */
  showButtons?: boolean
  /** Show position dots. */
  showDots?: boolean
  /** Label for the left/pass button. */
  leftLabel?: string
  /** Label for the right/keep button. */
  rightLabel?: string
}

/** A stack of cards that can be thrown left or right via drag, buttons, or keyboard. */
export function SwipeDeck({
  items,
  height = 320,
  showButtons = true,
  showDots = true,
  leftLabel = 'Skip',
  rightLabel = 'Keep',
  className,
  style,
  ...props
}: SwipeDeckProps) {
  const motionSafe = useMotionSafe()
  const [current, setCurrent] = useState(0)
  const [thrown, setThrown] = useState<{ index: number; dir: 'left' | 'right' }[]>([])
  const dragRef = useRef<{ startX: number; startY: number; dragging: boolean } | null>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const count = items.length

  const dismiss = useCallback((dir: 'left' | 'right') => {
    if (current >= count) return
    setThrown((prev) => [...prev, { index: current, dir }])
    setCurrent((c) => c + 1)
  }, [current, count])

  const undo = useCallback(() => {
    if (thrown.length === 0) return
    setThrown((prev) => prev.slice(0, -1))
    setCurrent((c) => c - 1)
  }, [thrown.length])

  // Keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('[data-slot="swipe-deck"]') === null) return
      if (e.key === 'ArrowLeft') { e.preventDefault(); dismiss('left') }
      if (e.key === 'ArrowRight') { e.preventDefault(); dismiss('right') }
      if (e.key === 'z' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [dismiss, undo])

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { startX: e.clientX, startY: e.clientY, dragging: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.startX
    dragRef.current.dragging = Math.abs(dx) > 4
    const slot = slotRef.current
    if (!slot || !dragRef.current.dragging || !motionSafe) return
    slot.style.transition = 'none'
    slot.style.transform = `translateX(${dx}px) rotate(${dx * 0.04}deg)`
    slot.style.opacity = String(1 - Math.abs(dx) / 300)
  }

  const onPointerUp = (e: React.PointerEvent) => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag?.dragging) return
    const slot = slotRef.current
    if (slot) {
      slot.style.transition = ''
      slot.style.transform = ''
      slot.style.opacity = ''
    }
    const dx = e.clientX - drag.startX
    if (Math.abs(dx) > 80) dismiss(dx < 0 ? 'left' : 'right')
  }

  const isGone = (index: number) => thrown.find((t) => t.index === index)

  return (
    <>
      <style href="wefik-swipe-deck" precedence="default">{css}</style>
      <div
        {...props}
        data-slot="swipe-deck"
        className={cn('flex flex-col gap-6', className)}
        style={style}
        tabIndex={0}
        aria-label={`Card deck. ${count - current} of ${count} remaining. Use arrow keys to dismiss.`}
        role="region"
      >
        <div className="wefik-deck relative" style={{ height }}>
          {items.map((item, i) => {
            const gone = isGone(i)
            const isActive = i === current
            const behind = i > current
            const scale = 1 - Math.min(i - current, 3) * 0.04
            const state = gone ? `gone-${gone.dir}` : behind ? 'behind' : undefined
            return (
              <div
                key={i}
                ref={isActive ? slotRef : undefined}
                className="wefik-deck-slot"
                data-state={state || undefined}
                data-active={isActive || undefined}
                style={behind ? ({ '--scale': scale } as React.CSSProperties) : undefined}
                onPointerDown={isActive ? onPointerDown : undefined}
                onPointerMove={isActive ? onPointerMove : undefined}
                onPointerUp={isActive ? onPointerUp : undefined}
                onPointerCancel={isActive ? onPointerUp : undefined}
                aria-hidden={!isActive}
              >
                {item}
              </div>
            )
          })}
          {current >= count && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 opacity-60">
              <div className="text-sm font-medium">All cards seen</div>
              <button type="button" className="wefik-deck-btn text-xs px-4 w-auto rounded-full" onClick={undo} disabled={thrown.length === 0}>
                Start over
              </button>
            </div>
          )}
        </div>
        {showDots && (
          <div className="wefik-deck-dots" aria-hidden="true">
            {Array.from({ length: count }).map((_, i) => (
              <span key={i} className="wefik-deck-dot" data-active={i === current || undefined} />
            ))}
          </div>
        )}
        {showButtons && current < count && (
          <div className="wefik-deck-actions">
            <button type="button" className="wefik-deck-btn" aria-label={leftLabel} onClick={() => dismiss('left')}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M5 10h10M5 10l4-4M5 10l4 4" /></svg>
            </button>
            <button type="button" className="wefik-deck-btn" aria-label="Undo" onClick={undo} disabled={thrown.length === 0}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M6 8H3V5M3.5 14.5A8 8 0 1 0 5 5.5L3 8" /></svg>
            </button>
            <button type="button" className="wefik-deck-btn" aria-label={rightLabel} onClick={() => dismiss('right')}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M15 10H5m10 0l-4-4m4 4l-4 4" /></svg>
            </button>
          </div>
        )}
      </div>
    </>
  )
}
