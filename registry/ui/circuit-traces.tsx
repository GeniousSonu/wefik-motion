import { cn } from '@/lib/utils'

const css = `
@keyframes wefik-trace { from { stroke-dashoffset: 9; } to { stroke-dashoffset: -100; } }
.wefik-trace { stroke-dasharray: 9 200; stroke-dashoffset: 9; animation: wefik-trace var(--time) linear var(--wait) infinite; }
@media (prefers-reduced-motion: reduce) { .wefik-trace { animation: none; stroke-dashoffset: -45; } }
`

export type CircuitTracesProps = React.ComponentProps<'div'> & {
  /** Colour of the board. */
  background?: string
  /** Colour of the traces and pads. */
  lineColor?: string
  /** Colour of the pulses. */
  pulseColor?: string
  /** Pixels between two neighbouring traces. */
  grid?: number
  /** Pace of the pulses, where 1 is normal. */
  speed?: number
  /** Another number lays out another board. */
  seed?: number
}

const COLS = 44
const ROWS = 26
const STEPS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]

/** Walks from free point to free point, mostly straight on, with bends of 45 degrees, as traces on a real board. */
function route(seed: number) {
  // Whole numbers only, so the server and the browser lay out the same board.
  let state = (seed * 2654435761) >>> 0 || 1
  const random = (below: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return Math.floor((state / 4294967296) * below)
  }
  const taken = new Set<number>()
  const traces: [number, number][][] = []
  for (let attempt = 0; attempt < 260; attempt++) {
    let [x, y] = [random(COLS), random(ROWS)]
    if (taken.has(y * COLS + x)) continue
    let way = random(4) * 2
    const points: [number, number][] = [[x, y]]
    const own = [y * COLS + x]
    const length = 5 + random(12)
    for (let step = 0; step < length; step++) {
      if (random(4) === 0) way = (way + (random(2) ? 1 : 7)) % 8
      const next: [number, number] = [x + STEPS[way][0], y + STEPS[way][1]]
      const key = next[1] * COLS + next[0]
      if (next[0] < 0 || next[1] < 0 || next[0] >= COLS || next[1] >= ROWS || taken.has(key) || own.includes(key)) break
      ;[x, y] = next
      own.push(key)
      points.push(next)
    }
    if (points.length < 4) continue
    own.forEach((key) => taken.add(key))
    traces.push(points)
  }
  return traces
}

/** A circuit board with pulses running along its traces. */
export function CircuitTraces({ background, lineColor, pulseColor, grid = 26, speed = 1, seed = 7, className, style, children, ...props }: CircuitTracesProps) {
  const traces = route(seed)
  const line = lineColor || 'var(--trace-line)'
  return (
    <div
      {...props}
      data-slot="circuit-traces"
      className={cn('relative isolate overflow-hidden bg-[#eef5f1] text-[#10291d] [--trace-line:#1f7a4d59] [--trace-pulse:#047857] dark:bg-[#04140e] dark:text-[#e3f5ec] dark:[--trace-line:#34d39940] dark:[--trace-pulse:#6ee7b7]', className)}
      style={{ ...(background && { background }), ...style }}
    >
      <style href="wefik-circuit-traces" precedence="default">{css}</style>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 min-h-full min-w-full -translate-1/2"
        width={COLS * grid}
        height={ROWS * grid}
        viewBox={`-0.5 -0.5 ${COLS} ${ROWS}`}
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        // Thinner behind the middle, where the words are.
        style={{ maskImage: 'radial-gradient(ellipse 45% 40% at center, #0004 30%, #000)' }}
      >
        {traces.map((points, i) => {
          const d = `M${points.map((point) => point.join(' ')).join('L')}`
          return (
            <g key={i}>
              <path d={d} stroke={line} strokeWidth={0.07} />
              {[points[0], points[points.length - 1]].map(([x, y], end) => (
                <circle key={end} cx={x} cy={y} r={0.17} stroke={line} strokeWidth={0.09} />
              ))}
              {i % 3 === 0 && speed > 0 && (
                <path d={d} pathLength={100} className="wefik-trace" stroke={pulseColor || 'var(--trace-pulse)'} strokeWidth={0.11} style={{ '--time': `${(3 + (i % 5)) / speed}s`, '--wait': `${-(i % 7) / speed}s` } as React.CSSProperties} />
              )}
            </g>
          )
        })}
      </svg>
      {children}
    </div>
  )
}
