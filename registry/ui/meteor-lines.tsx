import { cn } from '@/lib/utils'

const css = `
@keyframes wefik-meteor { 0% { transform: translateX(-60vmax); opacity: 0; } 12%, 70% { opacity: 1; } 100% { transform: translateX(110vmax); opacity: 0; } }
.wefik-meteor { animation: wefik-meteor var(--time) linear var(--wait) infinite backwards; }
@media (prefers-reduced-motion: reduce) { .wefik-meteor { animation: none; opacity: 0.4; } }
`

export type MeteorLinesProps = React.ComponentProps<'div'> & {
  /** How many there are. Only some are in view at a time. */
  count?: number
  /** Colour of the streaks. */
  color?: string
  /** Colour of the sky. */
  background?: string
  /** Which way they fly, in degrees. 90 is straight down. */
  angle?: number
  /** Pace, where 1 is normal. */
  speed?: number
  /** Length of the longest streak in pixels. */
  length?: number
}

/** Scattered, but the same on the server and in the browser: only whole numbers are mixed. */
function scatter(i: number, salt: number) {
  let x = Math.imul(i * 8 + salt + 1, 2654435761)
  x = Math.imul(x ^ (x >>> 15), 2246822507)
  x = Math.imul(x ^ (x >>> 13), 3266489909)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

/** Streaks of light crossing the sky, all in one direction. */
export function MeteorLines({ count = 18, color, background, angle = 125, speed = 1, length = 180, className, style, children, ...props }: MeteorLinesProps) {
  return (
    <div {...props} data-slot="meteor-lines" className={cn('relative isolate overflow-hidden bg-slate-100 text-slate-900 [--meteor:#475569] dark:bg-slate-950 dark:text-slate-50 dark:[--meteor:#cbd5e1]', className)} style={{ ...(background && { background }), ...style }}>
      <style href="wefik-meteor-lines" precedence="default">{css}</style>
      {/* The sheet is turned, not each streak, so their own movement stays a plain slide. */}
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[150vmax] -translate-1/2" style={{ rotate: `${angle}deg` }}>
        {Array.from({ length: Math.max(1, Math.min(60, Math.round(count))) }, (_, i) => {
          const time = (4 + scatter(i, 3) * 5) / Math.max(speed, 0.05)
          return (
            <span
              key={i}
              className="wefik-meteor absolute left-[10%] h-px rounded-full"
              style={{
                top: `${(scatter(i, 1) * 100).toFixed(1)}%`,
                width: Math.round(length * (0.5 + scatter(i, 2) / 2)),
                background: `linear-gradient(90deg, transparent, ${color || 'var(--meteor)'})`,
                '--time': `${time.toFixed(2)}s`,
                '--wait': `${(-time * scatter(i, 4)).toFixed(2)}s`,
              } as React.CSSProperties}
            />
          )
        })}
      </span>
      {children}
    </div>
  )
}
