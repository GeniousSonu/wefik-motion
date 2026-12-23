'use client'

import { type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

// pathLength="1" normalises stroke-dasharray to a 0–1 range regardless of the button's actual size,
// so the border draws itself without any JS measurement.

const css = `
.wefik-draw-btn { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 0.5em; font-weight: 500; white-space: nowrap; cursor: pointer; }
.wefik-draw-btn:disabled { cursor: not-allowed; opacity: 0.45; }
.wefik-draw-btn:active { opacity: 0.8; }
.wefik-draw-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; border-radius: inherit; }
.wefik-draw-rect { fill: none; stroke-dasharray: 1; stroke-dashoffset: 1; stroke-linecap: round; transition: stroke-dashoffset var(--wefik-draw-dur, 0.45s) ease; }
.wefik-draw-btn:is(:hover, :focus-visible) .wefik-draw-rect { stroke-dashoffset: 0; }
.wefik-draw-btn:focus-visible { outline: none; }
@media (prefers-reduced-motion: reduce) { .wefik-draw-rect { transition: none; stroke-dashoffset: 0 !important; } }
`

const sizes = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-7 text-base',
}

const radii = { none: 0, sm: 4, md: 8, lg: 14, full: 100 } as const

export type DrawButtonProps = ComponentProps<'button'> & {
  /** Stroke colour. Defaults to currentColor. */
  strokeColor?: string
  /** Stroke width in pixels. */
  strokeWidth?: number
  /** Seconds the draw animation takes. */
  duration?: number
  size?: keyof typeof sizes
  /** Corner rounding. `full` gives a pill shape. */
  radius?: keyof typeof radii
}

export function DrawButton({
  strokeColor,
  strokeWidth = 1.5,
  duration = 0.45,
  size = 'md',
  radius = 'md',
  className,
  style,
  children,
  type = 'button',
  disabled,
  ...props
}: DrawButtonProps) {
  const r = radii[radius]
  // For 'full', SVG rx/ry of a large value clips to the actual half-height automatically.
  const svgRx = radius === 'full' ? '50%' : `${r}px`

  return (
    <>
      <style href="wefik-draw-button" precedence="default">{css}</style>
      <button
        {...props}
        type={type}
        disabled={disabled}
        data-slot="draw-button"
        className={cn(
          'wefik-draw-btn text-neutral-900 dark:text-neutral-100',
          sizes[size],
          radius !== 'full' && r > 0 && `rounded-[${r}px]`,
          radius === 'full' && 'rounded-full',
          className,
        )}
        style={{ '--wefik-draw-dur': `${duration}s`, ...style } as React.CSSProperties}
      >
        <svg className="wefik-draw-svg" aria-hidden="true">
          <rect
            className="wefik-draw-rect"
            // pathLength="1" normalises the perimeter so dasharray/dashoffset are 0–1
            pathLength="1"
            x={strokeWidth / 2}
            y={strokeWidth / 2}
            // Sizes that are worked out belong in the style: Safari refuses calc() in an attribute.
            style={{ width: `calc(100% - ${strokeWidth}px)`, height: `calc(100% - ${strokeWidth}px)` }}
            rx={svgRx}
            ry={svgRx}
            stroke={strokeColor || 'currentColor'}
            strokeWidth={strokeWidth}
          />
        </svg>
        {children}
      </button>
    </>
  )
}
