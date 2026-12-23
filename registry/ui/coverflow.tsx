'use client'

import { useState, useCallback } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-coverflow { overflow: hidden; position: relative; user-select: none; }
.wefik-coverflow-track { display: flex; align-items: center; justify-content: center; gap: 0; perspective: var(--cf-perspective, 1000px); transform-style: preserve-3d; }
.wefik-coverflow-item { flex-shrink: 0; width: var(--cf-w, 220px); height: var(--cf-h, 300px); position: relative; transition: transform var(--cf-dur, 450ms) cubic-bezier(0.22, 1, 0.36, 1), z-index 0s; cursor: pointer; }
.wefik-coverflow-item img { width: 100%; height: 100%; object-fit: cover; display: block; border-radius: var(--cf-r, 8px); }
.wefik-coverflow-item::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 60%; background: linear-gradient(to bottom, transparent, rgba(0,0,0,0.5)); border-radius: 0 0 var(--cf-r, 8px) var(--cf-r, 8px); pointer-events: none; }
/* Reflection */
.wefik-coverflow-reflect { position: absolute; bottom: calc(-1 * var(--cf-h, 300px) * 0.4); left: 0; right: 0; height: calc(var(--cf-h, 300px) * 0.4); pointer-events: none; overflow: hidden; }
.wefik-coverflow-reflect img { width: 100%; height: 100%; object-fit: cover; border-radius: var(--cf-r, 8px); transform: scaleY(-1); opacity: 0.3; display: block; }
.wefik-coverflow-btn { position: absolute; top: 50%; transform: translateY(-50%); z-index: 10; background: rgba(0,0,0,0.4); border: none; border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: white; }
.wefik-coverflow-btn-prev { left: 8px; }
.wefik-coverflow-btn-next { right: 8px; }
.wefik-coverflow-btn:focus-visible { outline: 2px solid white; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .wefik-coverflow-item { transition: none; } }
`

export type CoverflowItem = {
  src: string
  alt?: string
  label?: string
}

export type CoverflowProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  items: CoverflowItem[]
  /** Width of each card in px. */
  itemWidth?: number
  /** Height of each card in px. */
  itemHeight?: number
  /** Number of visible items on each side of active. */
  visibleSides?: number
  /** Side card rotation angle in degrees. */
  sideAngle?: number
  /** Corner radius of each card in px. */
  radius?: number
  /** Show previous/next arrow buttons. */
  arrows?: boolean
  /** Show reflection effect. */
  reflection?: boolean
  /** Starting index. */
  defaultIndex?: number
}

export function Coverflow({
  items,
  itemWidth = 220,
  itemHeight = 300,
  visibleSides = 2,
  sideAngle = 55,
  radius = 8,
  arrows = true,
  reflection = false,
  defaultIndex = 0,
  className,
  style,
  ...props
}: CoverflowProps) {
  const motionSafe = useMotionSafe()
  const [active, setActive] = useState(defaultIndex)

  const prev = useCallback(() => setActive(i => Math.max(0, i - 1)), [])
  const next = useCallback(() => setActive(i => Math.min(items.length - 1, i + 1)), [items.length])

  const getTransform = (i: number) => {
    const offset = i - active
    const absOff = Math.abs(offset)
    if (absOff > visibleSides + 1) return { transform: 'scale(0)', opacity: 0, zIndex: 0 }
    const angle = offset > 0 ? -sideAngle : sideAngle
    const tx = offset * (itemWidth * 0.6)
    const scale = offset === 0 ? 1 : 0.85 - absOff * 0.05
    const opacity = absOff > visibleSides ? 0 : 1 - absOff * 0.1
    return {
      transform: offset === 0
        ? `translateX(${tx}px) scale(${scale})`
        : `translateX(${tx}px) rotateY(${angle}deg) scale(${scale})`,
      opacity,
      zIndex: 10 - absOff,
    }
  }

  return (
    <div
      {...props}
      data-slot="coverflow"
      className={cn('wefik-coverflow relative', className)}
      style={{
        '--cf-w': `${itemWidth}px`,
        '--cf-h': `${itemHeight}px`,
        '--cf-r': `${radius}px`,
        '--cf-dur': motionSafe ? '450ms' : '0ms',
        '--cf-perspective': `${itemWidth * 4}px`,
        height: itemHeight + (reflection ? itemHeight * 0.4 : 0),
        ...style,
      } as React.CSSProperties}
      onKeyDown={(e) => {
        props.onKeyDown?.(e)
        if (e.key === 'ArrowLeft') prev()
        if (e.key === 'ArrowRight') next()
      }}
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label="Gallery"
    >
      <style href="wefik-coverflow" precedence="default">{css}</style>
      <div className="wefik-coverflow-track" style={{ height: itemHeight }}>
        {items.map((item, i) => {
          const { transform, opacity, zIndex } = getTransform(i)
          return (
            <div
              key={i}
              className="wefik-coverflow-item"
              style={{ transform, opacity, zIndex, '--cf-dur': motionSafe ? '450ms' : '0ms' } as React.CSSProperties}
              // One picture at a time: the ones beside it are only seen at an angle.
              aria-hidden={i !== active}
              onClick={() => setActive(i)}
            >
              <img src={item.src} alt={item.alt ?? ''} draggable="false" />
              {reflection && i === active && (
                <div className="wefik-coverflow-reflect">
                  <img src={item.src} alt="" draggable="false" />
                </div>
              )}
            </div>
          )
        })}
      </div>
      {arrows && (
        <>
          <button className="wefik-coverflow-btn wefik-coverflow-btn-prev" onClick={prev} aria-label="Previous" disabled={active === 0}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 4L6 8l4 4" />
            </svg>
          </button>
          <button className="wefik-coverflow-btn wefik-coverflow-btn-next" onClick={next} aria-label="Next" disabled={active === items.length - 1}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 4l4 4-4 4" />
            </svg>
          </button>
        </>
      )}
    </div>
  )
}
