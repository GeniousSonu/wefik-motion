'use client'

import { cn } from '@/lib/utils'

const css = `
.wefik-roll { display: inline-flex; line-height: 1.2; font-variant-numeric: tabular-nums; white-space: pre; }
.wefik-roll-slot { display: inline-block; height: 1.2em; overflow: clip; mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent); }
.wefik-roll-strip { display: flex; flex-direction: column; transform: translateY(calc(var(--digit) * -10%)); transition: transform var(--roll-time) cubic-bezier(0.16, 1, 0.3, 1); }
.wefik-roll-strip > span { height: 1.2em; }
.wefik-roll-new { animation: wefik-roll-in var(--roll-time) cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes wefik-roll-in { from { opacity: 0; transform: translateY(0.5em); } }
@media (prefers-reduced-motion: reduce) { .wefik-roll-strip { transition: none; } .wefik-roll-new { animation: none; } }
`

const digits = Array.from({ length: 10 }, (_, digit) => <span key={digit}>{digit}</span>)

export type RollingNumberProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  value: number
  /** Locale for separators and currency. Fixed by default, so the server and the browser write the same thing. */
  locale?: string
  /** Options for Intl.NumberFormat, such as { style: 'currency', currency: 'EUR' }. */
  format?: Intl.NumberFormatOptions
  /** Seconds the digits take to roll. */
  duration?: number
}

export function RollingNumber({ value, locale = 'en-US', format, duration = 0.8, className, style, ...props }: RollingNumberProps) {
  const text = new Intl.NumberFormat(locale, { ...format, numberingSystem: 'latn' }).format(value)
  const parts = [...text]

  return (
    <span {...props} data-slot="rolling-number" className={cn('wefik-roll', className)} style={{ '--roll-time': `${duration}s`, ...style } as React.CSSProperties}>
      <style href="wefik-rolling-number" precedence="default">{css}</style>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="contents">
        {parts.map((part, index) => {
          // Counted from the right, so the units stay the units when the number gets longer.
          const key = parts.length - index
          return /\d/.test(part) ? (
            <span key={`d${key}`} className="wefik-roll-slot wefik-roll-new">
              <span className="wefik-roll-strip" style={{ '--digit': part } as React.CSSProperties}>{digits}</span>
            </span>
          ) : (
            <span key={`${part}${key}`} className="wefik-roll-new">{part}</span>
          )
        })}
      </span>
    </span>
  )
}
