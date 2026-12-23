'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const css = `
.wefik-stat { border-radius: 16px; background: #fff; color: #171717; padding: 24px; overflow: hidden;
  box-shadow: 0 1px 3px rgb(0 0 0/.08), 0 1px 2px rgb(0 0 0/.06); }
.dark .wefik-stat { background: #1c1c1e; color: #f0f0f0; }
.wefik-stat-label { font-size: 0.8125rem; font-weight: 500; letter-spacing: 0.02em; opacity: 0.75; }
.wefik-stat-value { font-size: 2.25rem; font-weight: 800; letter-spacing: -0.04em; line-height: 1.1; margin: 6px 0 2px; font-variant-numeric: tabular-nums; }
.wefik-stat-delta { display: inline-flex; align-items: center; gap: 3px; font-size: 0.8125rem; font-weight: 600; }
.wefik-stat-delta[data-dir="up"] { color: #15803d; }
.wefik-stat-delta[data-dir="down"] { color: #dc2626; }
.dark .wefik-stat-delta[data-dir="up"] { color: #4ade80; }
.dark .wefik-stat-delta[data-dir="down"] { color: #f87171; }
.wefik-stat-spark { display: block; width: 100%; height: 48px; margin-top: 16px; overflow: visible; }
.wefik-stat-spark-path { transition: stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1); }
@media (prefers-reduced-motion: reduce) { .wefik-stat-spark-path { transition: none; } }
`

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3
}

function formatValue(n: number, prefix: string, suffix: string, decimals: number) {
  const s = n.toFixed(decimals)
  return `${prefix}${Number(s).toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`
}

type SparklineProps = {
  data: number[]
  color: string
  animated: boolean
  started: boolean
}

function Sparkline({ data, color, animated, started }: SparklineProps) {
  const W = 240
  const H = 48
  const pad = 2
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (W - pad * 2)
    const y = H - pad - ((v - min) / range) * (H - pad * 2)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const d = `M${pts.join('L')}`

  const pathRef = useRef<SVGPathElement>(null)
  useEffect(() => {
    const path = pathRef.current
    if (!path) return
    const len = path.getTotalLength()
    path.style.strokeDasharray = `${len}`
    path.style.strokeDashoffset = started && animated ? '0' : `${len}`
  }, [started, animated, d])

  return (
    <svg className="wefik-stat-spark" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="none">
      <path
        ref={pathRef}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="wefik-stat-spark-path"
      />
    </svg>
  )
}

export type StatCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Metric name shown above the number. */
  label: string
  /** The final value to count up to. */
  value: number
  /** Text before the number, e.g. "$". */
  prefix?: string
  /** Text after the number, e.g. "%". */
  suffix?: string
  /** Decimal places shown. */
  decimals?: number
  /** Up or down delta label, e.g. "+12.3%". The sign is used for colour. */
  delta?: string
  /** Time-series data for the sparkline. */
  data?: number[]
  /** Sparkline colour as a CSS colour string. */
  sparkColor?: string
  /** Duration of the count-up animation in milliseconds. */
  duration?: number
}

/** A stat card: the number counts up on enter, with a sparkline that draws in. */
export function StatCard({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  delta,
  data = [],
  sparkColor = '#3b82f6',
  duration = 1200,
  className,
  style,
  ...props
}: StatCardProps) {
  const motionSafe = useMotionSafe()
  const root = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(root)
  const [display, setDisplay] = useState(motionSafe ? 0 : value)
  const [started, setStarted] = useState(!motionSafe)
  const startedRef = useRef(false)

  useEffect(() => {
    if (!onScreen || !motionSafe || startedRef.current) return
    startedRef.current = true
    setStarted(true)
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1)
      setDisplay(value * easeOutCubic(t))
      if (t < 1) requestAnimationFrame(tick)
      else setDisplay(value)
    }
    requestAnimationFrame(tick)
  }, [onScreen, motionSafe, value, duration])

  const dir = delta ? (delta.startsWith('+') ? 'up' : delta.startsWith('-') ? 'down' : undefined) : undefined

  return (
    <>
      <style href="wefik-stat-card" precedence="default">{css}</style>
      <div {...props} ref={root} data-slot="stat-card" className={cn('wefik-stat', className)} style={style}>
        <div className="wefik-stat-label">{label}</div>
        <div className="wefik-stat-value" aria-label={`${label}: ${formatValue(value, prefix, suffix, decimals)}`}>
          {formatValue(display, prefix, suffix, decimals)}
        </div>
        {delta && (
          <div className="wefik-stat-delta" data-dir={dir} aria-label={`Change: ${delta}`}>
            {dir === 'up' && (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M6 2l4 4H7v4H5V6H2z"/></svg>
            )}
            {dir === 'down' && (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M6 10L2 6h3V2h2v4h3z"/></svg>
            )}
            <span>{delta}</span>
          </div>
        )}
        {data.length > 1 && (
          <Sparkline data={data} color={sparkColor} animated={motionSafe} started={started} />
        )}
      </div>
    </>
  )
}
