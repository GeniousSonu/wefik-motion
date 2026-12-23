import { cn } from '@/lib/utils'

const css = `
@keyframes wefik-beam { from { transform: rotate(calc(var(--sweep) * -1)); } to { transform: rotate(var(--sweep)); } }
.wefik-beam { animation: wefik-beam var(--time) ease-in-out infinite alternate; }
@media (prefers-reduced-motion: reduce) { .wefik-beam { animation: none; } }
`

export type ConicBeamProps = React.ComponentProps<'div'> & {
  /** Colour of the light. */
  color?: string
  /** Colour of the dark around it. */
  background?: string
  /** How wide the beam opens, in degrees. */
  angle?: number
  /** How far it swings to each side, in degrees. 0 keeps it still. */
  sweep?: number
  /** Seconds from one side to the other. */
  speed?: number
  /** How bright it is, from 0 to 1. */
  intensity?: number
  /** Where the lamp hangs. */
  origin?: 'top' | 'top-left' | 'top-right'
}

const lamps = { top: ['50%', 180], 'top-left': ['0%', 135], 'top-right': ['100%', 225] } as const

/** A stage lamp that swings slowly over whatever stands in front of it. */
export function ConicBeam({ color = '#fbbf24', background = '#0a0a0a', angle = 40, sweep = 18, speed = 8, intensity = 0.4, origin = 'top', className, style, children, ...props }: ConicBeamProps) {
  const [left, facing] = lamps[origin]
  return (
    <div {...props} data-slot="conic-beam" className={cn('relative isolate overflow-hidden text-white', className)} style={{ background, ...style }}>
      <style href="wefik-conic-beam" precedence="default">{css}</style>
      {/* A square with the lamp at its middle, large enough that its corners never show as it turns. */}
      <span aria-hidden="true" className="pointer-events-none absolute top-0 -z-10 aspect-square w-[300vmax] -translate-1/2" style={{ left, opacity: intensity }}>
        <span
          className="wefik-beam absolute inset-0"
          style={{
            '--sweep': `${sweep}deg`,
            '--time': `${Math.max(speed, 0.5)}s`,
            background: `conic-gradient(from ${facing - angle / 2}deg, transparent, ${color} ${angle / 2}deg, transparent ${angle}deg)`,
            maskImage: 'radial-gradient(closest-side, #000, #0006 45%, transparent 75%)',
          } as React.CSSProperties}
        />
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute top-0 -z-10 size-40 -translate-1/2 rounded-full blur-2xl" style={{ left, background: color, opacity: intensity }} />
      {children}
    </div>
  )
}
