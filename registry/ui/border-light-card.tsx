'use client'

import { useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-blc-grid { --x: -9999px; --y: -9999px; position: relative; }
.wefik-blc-item {
  position: relative; border-radius: var(--r, 16px); background: var(--bg, #fff);
  color: var(--ink, #171717); padding: var(--pad, 24px); overflow: hidden;
  outline: none; cursor: default;
  box-shadow: 0 1px 3px rgb(0 0 0/.08), 0 1px 2px rgb(0 0 0/.06);
  transition: box-shadow 0.2s;
}
.dark .wefik-blc-item { --bg: #1c1c1e; --ink: #f0f0f0; }
.wefik-blc-item::before {
  content: ''; position: absolute; inset: -1px; border-radius: inherit;
  background: radial-gradient(300px circle at calc(var(--lx, -9999px) - 1px) calc(var(--ly, -9999px) - 1px), hsl(var(--h,220) 100% 68% / 0.65), transparent 70%);
  pointer-events: none; z-index: 0;
  transition: opacity 0.2s;
  opacity: 0;
  -webkit-mask: linear-gradient(#000, #000) content-box, linear-gradient(#000, #000);
  -webkit-mask-composite: destination-out;
  mask-composite: exclude;
  padding: 1px;
}
.wefik-blc-grid[data-lit] .wefik-blc-item::before { opacity: 1; }
.wefik-blc-item > * { position: relative; z-index: 1; }
@media (hover: none) { .wefik-blc-item::before { display: none; } }
@media (prefers-reduced-motion: reduce) { .wefik-blc-item::before, .wefik-blc-item { transition: none; } }
`

export type BorderLightCardItem = {
  /** Rendered inside the card. */
  children: ReactNode
  className?: string
}

export type BorderLightCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** The cards, two or more. */
  items: BorderLightCardItem[]
  /** Border-light hue, 0–360. */
  hue?: number
  /** Gap between cards in pixels. */
  gap?: number
  /** Minimum card width in pixels; the grid wraps automatically. */
  minWidth?: number
}

/** A grid of cards whose borders light up near the pointer, with the glow shared across neighbours. */
export function BorderLightCard({ items, hue = 220, gap = 16, minWidth = 240, className, style, onPointerMove, onPointerLeave, ...props }: BorderLightCardProps) {
  const grid = useRef<HTMLDivElement>(null)

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e)
    const el = grid.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    // Set local coords per card via CSS vars
    el.setAttribute('data-lit', '1')
    el.querySelectorAll<HTMLElement>('.wefik-blc-item').forEach((card) => {
      const cr = card.getBoundingClientRect()
      const lx = e.clientX - cr.left
      const ly = e.clientY - cr.top
      card.style.setProperty('--lx', `${lx}px`)
      card.style.setProperty('--ly', `${ly}px`)
    })
    // unused, keeps ref happy
    void (x + y)
  }

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e)
    grid.current?.removeAttribute('data-lit')
  }

  return (
    <>
      <style href="wefik-border-light-card" precedence="default">{css}</style>
      <div
        {...props}
        ref={grid}
        data-slot="border-light-card"
        className={cn('wefik-blc-grid', className)}
        style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))`, gap, ...style }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {items.map((item, i) => (
          <div
            key={i}
            className={cn('wefik-blc-item', item.className)}
            style={{ '--h': hue } as React.CSSProperties}
          >
            {item.children}
          </div>
        ))}
      </div>
    </>
  )
}
