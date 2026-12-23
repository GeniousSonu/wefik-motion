'use client'

import { cn } from '@/lib/utils'

export type GridBeamsProps = React.ComponentProps<'div'> & {
  /** Spacing between grid lines in pixels. */
  gap?: number
  /** Colour of the grid lines. */
  lineColor?: string
  /** Colour of the travelling beams. */
  beamColor?: string
  /** How many seconds a beam takes to cross its line. */
  speed?: number
  /** Width of the beam in pixels. */
  beamWidth?: number
  /** Background colour. */
  background?: string
}

export function GridBeams({
  gap = 60,
  lineColor,
  beamColor,
  speed = 3.5,
  beamWidth = 100,
  background,
  className,
  style,
  children,
  ...props
}: GridBeamsProps) {
  const id = 'wefik-gb'
  const css = `
@keyframes wefik-beam-h {
  from { transform: translateX(-${beamWidth}px); }
  to   { transform: translateX(calc(var(--gb-w, 1200px) + ${beamWidth}px)); }
}
@keyframes wefik-beam-v {
  from { transform: translateY(-${beamWidth}px); }
  to   { transform: translateY(calc(var(--gb-h, 800px) + ${beamWidth}px)); }
}
@media (prefers-reduced-motion: reduce) {
  .wefik-gb-beam { animation: none !important; opacity: 0 !important; }
}
`

  return (
    <div
      {...props}
      style={{ background, ...style }}
      className={cn('relative isolate overflow-hidden', className)}
    >
      <style href={`${id}-styles`} precedence="default">{css}</style>
      {/* SVG grid pattern */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`${id}-grid`} width={gap} height={gap} patternUnits="userSpaceOnUse">
            <path
              d={`M ${gap} 0 L 0 0 0 ${gap}`}
              fill="none"
              stroke={lineColor || 'currentColor'}
              strokeWidth="0.5"
              opacity="0.15"
            />
          </pattern>
          {/* Horizontal beam gradient */}
          <linearGradient id={`${id}-bh`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={beamColor || 'currentColor'} stopOpacity="0" />
            <stop offset="50%" stopColor={beamColor || 'currentColor'} stopOpacity="1" />
            <stop offset="100%" stopColor={beamColor || 'currentColor'} stopOpacity="0" />
          </linearGradient>
          {/* Vertical beam gradient */}
          <linearGradient id={`${id}-bv`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={beamColor || 'currentColor'} stopOpacity="0" />
            <stop offset="50%" stopColor={beamColor || 'currentColor'} stopOpacity="1" />
            <stop offset="100%" stopColor={beamColor || 'currentColor'} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}-grid)`} />
        {/* Horizontal beams on a few rows */}
        {[0.2, 0.5, 0.75].map((frac, i) => (
          <rect
            key={i}
            className="wefik-gb-beam"
            y={`calc(${frac * 100}% - 1px)`}
            width={beamWidth}
            height="1.5"
            fill={`url(#${id}-bh)`}
            style={{
              animation: `wefik-beam-h ${speed * (0.9 + i * 0.3)}s linear infinite`,
              animationDelay: `${i * speed * 0.4}s`,
            }}
          />
        ))}
        {/* Vertical beams on a few columns */}
        {[0.3, 0.65].map((frac, i) => (
          <rect
            key={i}
            className="wefik-gb-beam"
            x={`calc(${frac * 100}% - 1px)`}
            y="0"
            width="1.5"
            height={beamWidth}
            fill={`url(#${id}-bv)`}
            style={{
              animation: `wefik-beam-v ${speed * (1.1 + i * 0.4)}s linear infinite`,
              animationDelay: `${i * speed * 0.6 + speed * 0.2}s`,
            }}
          />
        ))}
      </svg>
      {children}
    </div>
  )
}
