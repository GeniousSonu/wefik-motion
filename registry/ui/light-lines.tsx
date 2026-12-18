'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

// Thin vertical lines with bright dashes that run along them, drawn on a 1920 by 1080 canvas that stretches to fit.
// Each pair is the line's left edge and its width.
const LINES: [number, number][] = [
  [1253.6, 4.5],
  [873.3, 1.8],
  [1100, 1.8],
  [1547.1, 4.5],
  [615, 4.5],
  [684.6, 1.8],
  [1369.4, 1.8],
  [1310.2, 0.9],
  [1233.4, 0.9],
  [124.2, 0.9],
  [1818.4, 4.5],
  [70.3, 4.5],
  [1618.6, 1.8],
  [455.9, 1.8],
  [328.7, 1.8],
  [300.8, 4.6],
  [1666.4, 0.9],
]

// The dashes. Each one belongs to a line and travels down or up it; the path is the dashes of that line.
const LIGHTS: { dir: 'down' | 'up'; d: string }[] = [
  { dir: 'up', d: 'M619.5,298.4H615v19.5h4.5V298.4z M619.5,674.8H615v9.8h4.5V674.8z M619.5,135.1H615v5.6h4.5V135.1z M619.5,55.5H615v68.7h4.5V55.5z' },
  { dir: 'up', d: 'M1258.2,531.9h-4.5v8.1h4.5V531.9z M1258.2,497.9h-4.5v17.9h4.5V497.9z M1258.2,0h-4.5v25.3h4.5V0z M1258.2,252.2h-4.5v42.4h4.5V252.2z' },
  { dir: 'up', d: 'M875.1,123.8h-1.8v4h1.8V123.8z M875.1,289.4h-1.8v24.1h1.8V289.4z M875.1,0h-1.8v31.4h1.8V0z M875.1,50.2h-1.8v11.5h1.8V50.2z' },
  { dir: 'down', d: 'M1101.8,983.8h-1.8v8.2h1.8V983.8z M1101.8,1075.9h-1.8v4.1h1.8V1075.9z M1101.8,873.7h-1.8v4.2h1.8V873.7z M1101.8,851h-1.8v18.2h1.8V851z' },
  { dir: 'down', d: 'M686.4,822.7h-1.8v3.8h1.8V822.7z M686.4,928.4h-1.8v23h1.8V928.4z M686.4,1043.8h-1.8v36.2h1.8V1043.8z' },
  { dir: 'down', d: 'M1551.6,860.9h-4.4v-34.1h4.4V860.9z M1551.6,533.5h-4.4v-13.9h4.4V533.5z M1551.6,1080h-4.4v-89.1h4.4V1080z' },
  { dir: 'down', d: 'M1311.1,707.7h-0.9V698h0.9V707.7z M1311.1,436.8h-0.9v-58.9h0.9V436.8z M1311.1,140.7h-0.9V48h0.9V140.7z' },
  { dir: 'down', d: 'M125.1,514.5h-0.9v-9.7h0.9V514.5z M125.1,243.6h-0.9v-58.9h0.9V243.6z' },
  { dir: 'up', d: 'M305.4,806.7h-4.6v-42.5h4.6V806.7z M305.4,398.5h-4.6v-17.3h4.6V398.5z M305.4,1080h-4.6V968.8h4.6V1080z' },
  { dir: 'up', d: 'M1822.9,170.7h-4.5v13.7h4.5V170.7z M1822.9,435.1h-4.5v6.8h4.5V435.1z M1822.9,55.9h-4.5v4h4.5V55.9z M1822.9,0h-4.5v48.3h4.5V0z' },
  { dir: 'down', d: 'M1666.4,331.5h0.9v9.7h-0.9V331.5z M1666.4,602.4h0.9v58.9h-0.9V602.4z M1666.4,898.5h0.9v92.7h-0.9V898.5z' },
  { dir: 'down', d: 'M1620.4,200.7h-1.8v6.4h1.8V200.7z M1620.4,469.1h-1.8v39h1.8V469.1z M1620.4,0h-1.8v51h1.8V0z M1620.4,81.3h-1.8V100h1.8V81.3z' },
  { dir: 'down', d: 'M74.8,201h-4.5v16.2h4.5V201z M74.8,512.3h-4.5v8.1h4.5V512.3z M74.8,65.8h-4.5v4.6h4.5V65.8z M74.8,0h-4.5v56.8h4.5V0z' },
  { dir: 'down', d: 'M1371.2,655.3h-1.8v6.3h1.8V655.3z M1371.2,829.7h-1.8v37.9h1.8V829.7z M1371.2,1020.3h-1.8v59.7h1.8V1020.3z' },
  { dir: 'down', d: 'M1234.3,898.1h-0.9v-4.9h0.9V898.1z M1234.3,762.5h-0.9v-29.5h0.9V762.5z M1234.3,614.4h-0.9v-46.4h0.9V614.4z' },
  { dir: 'down', d: 'M457.7,1010.8h-1.8v-18.1h1.8V1010.8z M457.7,507.5h-1.8V398h1.8V507.5z' },
  { dir: 'up', d: 'M330.5,170.7h-1.8v13.7h1.8V170.7z M330.5,435.1h-1.8v6.8h1.8V435.1z M330.5,55.9h-1.8v4h1.8V55.9z M330.5,0h-1.8v48.3h1.8V0z' },
]

const SPAN = 1080

export type LightLinesDirection = 'mixed' | 'down' | 'up'

export type LightLinesProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Opacity of the static lines, from 0 to 1. */
  linesOpacity?: number
  /** Opacity of the moving dashes, from 0 to 1. */
  lightsOpacity?: number
  /** How fast the dashes run. 0 stops them. */
  speed?: number
  /** Which way the dashes run: each line has its own way, or all of them run one way. */
  direction?: LightLinesDirection
  /** Colour at the start of the gradient, as a hex value. */
  gradientFrom?: string
  /** Colour at the end of the gradient, as a hex value. */
  gradientTo?: string
  /** Angle of the gradient in degrees. 180 runs from top to bottom. */
  gradientAngle?: number
  /** Colour of the moving dashes. */
  lightColor?: string
  /** Colour of the static lines. */
  lineColor?: string
  /** A soft glow around the dashes, in pixels. 0 turns it off. */
  glow?: number
}

export function LightLines({
  linesOpacity = 0.05,
  lightsOpacity = 0.9,
  speed = 1,
  direction = 'mixed',
  gradientFrom = '#2462F6',
  gradientTo = '#5999F8',
  gradientAngle = 180,
  lightColor = '#ffffff',
  lineColor = '#ffffff',
  glow = 0,
  className,
  style,
  children,
  ...props
}: LightLinesProps) {
  const root = useRef<HTMLDivElement>(null)
  const speedRef = useRef(speed)
  const wake = useRef<VoidFunction>(() => undefined)

  useEffect(() => {
    speedRef.current = speed
    wake.current()
  }, [speed])

  useEffect(() => {
    const container = root.current
    if (!container) return
    const dashes = [...container.querySelectorAll<SVGPathElement>('[data-light]')]
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    // Each dash has its own length of run and its own place in it, so no two move together.
    const runs = dashes.map((_, index) => {
      const length = ((index * 37 + 11) % 60) * 0.5 + 1.5
      return { length, phase: ((index * 53 + 7) % 100) / 100 }
    })
    let clock = 0
    let last = 0
    let raf = 0
    let visible = false

    const place = () => {
      dashes.forEach((dash, index) => {
        const run = runs[index]
        const progress = (((clock / run.length + run.phase) % 1) + 1) % 1
        const from = dash.dataset.dir === 'up' ? SPAN : -SPAN
        dash.style.transform = `translateY(${from * (1 - 2 * progress)}px)`
      })
    }
    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden || motion.matches) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      clock += dt * Math.max(0, speedRef.current)
      place()
      if (speedRef.current > 0) raf = requestAnimationFrame(frame)
    }
    const start = () => {
      if (raf || !visible || document.hidden || motion.matches) return
      last = 0
      raf = requestAnimationFrame(frame)
    }
    wake.current = start
    place()

    const view = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      start()
    })
    view.observe(container)
    document.addEventListener('visibilitychange', start)
    motion.addEventListener('change', start)
    return () => {
      wake.current = () => undefined
      cancelAnimationFrame(raf)
      view.disconnect()
      document.removeEventListener('visibilitychange', start)
      motion.removeEventListener('change', start)
    }
  }, [])

  return (
    <div
      {...props}
      ref={root}
      style={{ background: `linear-gradient(${gradientAngle}deg, ${gradientFrom} 0%, ${gradientTo} 100%)`, ...style }}
      className={cn('relative isolate overflow-hidden', className)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 left-1/2 -z-10 aspect-[1920/1080] h-full min-w-full -translate-x-1/2"
      >
        <g style={{ opacity: linesOpacity }}>
          {LINES.map(([x, width]) => (
            <rect key={x} x={x} width={width} height={SPAN} fill={lineColor} />
          ))}
        </g>
        <g style={{ opacity: lightsOpacity, filter: glow > 0 ? `drop-shadow(0 0 ${glow}px ${lightColor})` : undefined }}>
          {LIGHTS.map((light, index) => {
            const dir = direction === 'mixed' ? light.dir : direction
            return <path key={index} data-light="" data-dir={dir} d={light.d} fill={lightColor} />
          })}
        </g>
      </svg>
      {children}
    </div>
  )
}
