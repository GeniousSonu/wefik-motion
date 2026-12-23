'use client'

import { AnimatedCounter } from '@/components/ui/animated-counter'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-stats-band { position: relative; overflow: hidden; }
.wefik-stats-band-bg {
  position: absolute; inset: 0;
  background-image: url('/images/landscapes/heather-mist.webp');
  background-size: cover; background-position: center 40%;
  opacity: 0.25;
}
.wefik-stats-band-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(135deg, #1e3a2f 0%, #0f2318 100%);
}
.wefik-stats-band-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 2px; }
.wefik-stats-cell {
  display: flex; flex-direction: column; gap: 0.25rem; padding: 2.5rem 2rem;
  background: color-mix(in srgb, #4ade80 6%, transparent);
  border: 1px solid color-mix(in srgb, #4ade80 15%, transparent);
  border-radius: 0;
}
.wefik-stats-cell:first-child { border-radius: 16px 0 0 16px; }
.wefik-stats-cell:last-child { border-radius: 0 16px 16px 0; }
@media (max-width: 640px) {
  .wefik-stats-cell { border-radius: 0 !important; }
  .wefik-stats-cell:first-child { border-radius: 16px 16px 0 0 !important; }
  .wefik-stats-cell:last-child { border-radius: 0 0 16px 16px !important; }
}
.wefik-stats-value { font-size: clamp(2rem, 5vw, 2.75rem); font-weight: 800; letter-spacing: -0.04em; line-height: 1; font-variant-numeric: tabular-nums; color: #4ade80; }
.wefik-stats-label { font-size: 0.875rem; color: #86efac; line-height: 1.4; opacity: 0.85; }
`

type Stat = {
  /** The number to count to. */
  value: number
  /** Text before the number. */
  prefix?: string
  /** Text after the number. */
  suffix?: string
  /** Decimal places. */
  decimals?: number
  /** Descriptive label below the number. */
  label: string
}

export type StatsBandProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Section headline. */
  heading?: React.ReactNode
  /** Array of stats to display. */
  stats?: Stat[]
  /** Animation duration in seconds. */
  duration?: number
}

const defaultStats: Stat[] = [
  { value: 412, suffix: '', label: 'Bikes mended this year' },
  { value: 73, suffix: '', label: 'Volunteer fixers' },
  { value: 1800, suffix: '+', label: 'Members across the city' },
  { value: 11, suffix: '', label: 'Years running the co-op' },
]

/** A band of four key metrics that count up when scrolled into view, over a photographic backdrop. */
export function StatsBand({
  heading = 'Millbrook Bike Co-op by the numbers',
  stats = defaultStats,
  duration = 1.4,
  className,
  style,
  ...props
}: StatsBandProps) {
  const motionSafe = useMotionSafe()

  return (
    <>
      <style href="wefik-stats-band" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="stats-band"
        className={cn('wefik-stats-band py-16 md:py-24', className)}
        style={style}
      >
        <div className="wefik-stats-band-overlay" aria-hidden="true" />
        <div className="wefik-stats-band-bg" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-6xl px-5 md:px-8">
          {heading && (
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-balance text-green-100 md:text-3xl">{heading}</h2>
            </div>
          )}
          <div className="wefik-stats-band-grid">
            {stats.map((stat, i) => (
              <div key={i} className="wefik-stats-cell">
                <span className="wefik-stats-value">
                  {stat.prefix}
                  <AnimatedCounter
                    value={stat.value}
                    decimals={stat.decimals}
                    duration={motionSafe ? duration : 0}
                  />
                  {stat.suffix}
                </span>
                <span className="wefik-stats-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
