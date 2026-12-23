'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-layered { transform-style: preserve-3d; transform: rotateX(calc(var(--tilt-x, 0) * 1deg)) rotateY(calc(var(--tilt-y, 0) * 1deg)); transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
.wefik-layered[data-sway="true"]:not([data-held]) { animation: wefik-layered-sway 7s ease-in-out infinite alternate; }
@keyframes wefik-layered-sway { from { transform: rotateX(8deg) rotateY(-26deg); } to { transform: rotateX(-6deg) rotateY(26deg); } }
@media (prefers-reduced-motion: reduce) { .wefik-layered { transition: none; animation: none !important; transform: rotateX(6deg) rotateY(-18deg); } }
`

export type LayeredTextProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  text: string
  /** Thickness of the letters in pixels. */
  depth?: number
  /** Copies the thickness is made of. More is smoother and costs more. */
  layers?: number
  /** Colour of the front. The text colour when left out. */
  color?: string
  /** Colour of the sides. */
  sideColor?: string
  /** Most degrees it turns towards the pointer. */
  turn?: number
  /** Sways by itself while nobody points at it. */
  sway?: boolean
}

/** Solid lettering built from stacked copies of real text. */
export function LayeredText({ text, depth = 28, layers = 14, color, sideColor, turn = 32, sway = true, className, style, onPointerMove, onPointerLeave, ...props }: LayeredTextProps) {
  const block = useRef<HTMLSpanElement>(null)
  const count = Math.max(2, Math.round(layers))
  return (
    <div
      {...props}
      data-slot="layered-text"
      className={cn('inline-block font-black tracking-tight whitespace-nowrap text-neutral-950 select-none dark:text-white', className)}
      style={{ perspective: 900, ...style }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        const element = block.current
        if (!element || event.pointerType === 'touch') return
        const box = event.currentTarget.getBoundingClientRect()
        element.dataset.held = ''
        element.style.setProperty('--tilt-y', (((event.clientX - box.left) / box.width - 0.5) * 2 * turn).toFixed(1))
        element.style.setProperty('--tilt-x', (((event.clientY - box.top) / box.height - 0.5) * -2 * turn * 0.7).toFixed(1))
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        delete block.current?.dataset.held
      }}
    >
      <style href="wefik-layered-text" precedence="default">{css}</style>
      <span ref={block} className="wefik-layered relative inline-block" data-sway={sway}>
        {Array.from({ length: count }, (_, index) => {
          const front = index === count - 1
          const z = Math.round((index / (count - 1) - 0.5) * depth * 10) / 10
          return (
            <span
              key={index}
              aria-hidden={!front}
              className={front ? 'relative inline-block' : 'absolute inset-0 text-(--side,#d4d4d4) dark:text-(--side,#404040)'}
              style={{ transform: `translateZ(${z}px)`, ...(front ? { color } : ({ '--side': sideColor } as React.CSSProperties)) }}
            >
              {text}
            </span>
          )
        })}
      </span>
    </div>
  )
}
