'use client'

import { cn } from '@/lib/utils'

export type ContourPatternType = 'dots' | 'checks' | 'stripes' | 'cross' | 'zigzag' | 'triangles'

export type ContourPatternProps = React.ComponentProps<'div'> & {
  /** Pattern shape. */
  pattern?: ContourPatternType
  /** Scale of the pattern in pixels. */
  scale?: number
  /** Colour of the pattern marks. */
  color?: string
  /** Background colour. */
  background?: string
  /** Fade the pattern toward the edges. */
  vignette?: boolean
  /** Rotate the pattern in degrees. */
  rotation?: number
}

export function ContourPattern({
  pattern = 'dots',
  scale = 24,
  color,
  background,
  vignette = false,
  rotation = 0,
  className,
  style,
  children,
  ...props
}: ContourPatternProps) {
  // The drawing is only the shape. The colour comes from outside, so it can follow the theme.
  const c = 'black'
  const s = scale

  const patternMap: Record<ContourPatternType, string> = {
    dots: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'%3E%3Ccircle cx='${s / 2}' cy='${s / 2}' r='${s * 0.08}' fill='${c}'/%3E%3C/svg%3E")`,
    checks: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'%3E%3Crect x='0' y='0' width='${s / 2}' height='${s / 2}' fill='${c}' opacity='0.15'/%3E%3Crect x='${s / 2}' y='${s / 2}' width='${s / 2}' height='${s / 2}' fill='${c}' opacity='0.15'/%3E%3C/svg%3E")`,
    stripes: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'%3E%3Crect x='0' y='0' width='${s / 2}' height='${s}' fill='${c}' opacity='0.12'/%3E%3C/svg%3E")`,
    cross: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'%3E%3Crect x='${s / 2 - 0.5}' y='0' width='1' height='${s}' fill='${c}' opacity='0.3'/%3E%3Crect x='0' y='${s / 2 - 0.5}' width='${s}' height='1' fill='${c}' opacity='0.3'/%3E%3C/svg%3E")`,
    zigzag: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s * 2}' height='${s}'%3E%3Cpolyline points='0,${s / 2} ${s / 2},0 ${s},${s / 2} ${s * 1.5},0 ${s * 2},${s / 2}' fill='none' stroke='${c}' stroke-width='1.5' opacity='0.3'/%3E%3C/svg%3E")`,
    triangles: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'%3E%3Cpolygon points='${s / 2},2 ${s - 2},${s - 2} 2,${s - 2}' fill='none' stroke='${c}' stroke-width='1' opacity='0.25'/%3E%3C/svg%3E")`,
  }

  return (
    <div
      {...props}
      style={{ background, ...style }}
      className={cn('relative isolate overflow-hidden', className)}
    >
      {/* Pattern overlay */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={vignette ? { maskImage: 'radial-gradient(ellipse at center, #000 35%, transparent 75%)' } : undefined}>
      <span
        className="absolute inset-0"
        style={{
          // As a picture, not a plain colour: tools that check contrast would take the whole sheet for the background.
          backgroundImage: `linear-gradient(${color || 'currentColor'} 0 0)`,
          opacity: color ? 1 : 0.5,
          maskImage: patternMap[pattern],
          maskSize: `${pattern === 'zigzag' ? scale * 2 : scale}px ${scale}px`,
          transform: rotation ? `rotate(${rotation}deg) scale(1.5)` : undefined,
        }}
      />
      </span>
      {children}
    </div>
  )
}
