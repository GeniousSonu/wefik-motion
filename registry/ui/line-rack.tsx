'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

/*
 * An isometric line drawing: a tray holding six component tiles. World space is
 * x/y on the ground and z up, seen from the usual 2:1 angle. Tile 0 is at the
 * back and is painted first, so each nearer tile covers the one behind it.
 */
type Point = [number, number]
/** A sample of a flat outline, with the direction it faces. */
type Sample = { u: number; v: number; nu: number; nv: number }

const N = 6
const W = 72
const H = 60
const GAP = 21
const THICK = 3
const X0 = -7
const X1 = W + 7
const Y0 = -12
const Y1 = (N - 1) * GAP + 12
const WALL = 18
const RIM = 4.5

/** How every tile rests, back to front: leaning a little unevenly, with one already standing proud. */
const LEAN = [-17, -14, -12, -6, -12, -10]
const PROUD = [0, 0, 0, 25, 0, 0]
const FIRST = 3
const BACK = -22
const FWD = 18
const DURATION = 700
const BEAT = 1400
/** Front, middle, back, then rest. */
const TOUR = [5, 3, 1, -1]
const NAMES = ['Chart', 'Checklist', 'Profile', 'Slider', 'Switch', 'Button']

const COS45 = Math.SQRT1_2
const UP = Math.sqrt(1 - 0.25)
const project = (x: number, y: number, z: number): Point => [(x - y) * COS45, (x + y) * COS45 * 0.5 - z * UP]

const n2 = (value: number) => Math.round(value * 100) / 100
const open = (points: Point[]) => 'M' + points.map(([x, y]) => `${n2(x)} ${n2(y)}`).join('L')
const closed = (points: Point[]) => open(points) + 'Z'

function rounded(u0: number, v0: number, u1: number, v1: number, r: number, steps = 6): Sample[] {
  const corners = [
    [u1 - r, v1 - r, 0],
    [u0 + r, v1 - r, 90],
    [u0 + r, v0 + r, 180],
    [u1 - r, v0 + r, 270],
  ]
  return corners.flatMap(([cu, cv, from]) =>
    Array.from({ length: steps + 1 }, (_, k) => {
      const angle = ((from + (90 * k) / steps) * Math.PI) / 180
      return { u: cu + r * Math.cos(angle), v: cv + r * Math.sin(angle), nu: Math.cos(angle), nv: Math.sin(angle) }
    }),
  )
}

const ellipse = (u: number, v: number, r: number): Point[] =>
  Array.from({ length: 25 }, (_, k) => [u + r * Math.cos((k / 24) * Math.PI * 2), v + r * Math.sin((k / 24) * Math.PI * 2)])
const box = (u0: number, v0: number, u1: number, v1: number, r: number): Point[] => {
  const ring = rounded(u0, v0, u1, v1, r, 5).map((s): Point => [s.u, s.v])
  return [...ring, ring[0]]
}
const line = (u0: number, u1: number, v: number): Point[] => [
  [u0, v],
  [u1, v],
]

/** What is drawn on each tile face, in the tile's own (across, up) coordinates. */
const WIDGETS: Point[][][] = [
  [box(16, 26, 26, 39, 2), box(31, 26, 41, 49, 2), box(46, 26, 56, 43, 2), line(12, 60, 22)],
  [box(12, 40, 22, 50, 2.5), line(29, 58, 45), box(12, 25, 22, 35, 2.5), line(29, 50, 30)],
  [ellipse(22, 40, 10), line(39, 60, 44), line(39, 53, 36), line(12, 60, 22)],
  [line(10, 40, 37), line(54, 62, 37), ellipse(47, 37, 7)],
  [box(16, 29, 56, 49, 10), ellipse(46, 39, 7)],
  [box(12, 30, 60, 48, 9), line(26, 46, 39)],
]
const SHAPE = rounded(0, 0, W, H, 8)

/** The paths of tile `i` leaning `angle` degrees (negative leans back) and raised by `raise`. */
function tile(i: number, angle: number, raise: number) {
  const s = Math.sin((angle * Math.PI) / 180)
  const c = Math.cos((angle * Math.PI) / 180)
  const face = ([u, v]: Point) => project(u, i * GAP + v * s, v * c + raise)
  const behind = ([u, v]: Point) => project(u, i * GAP + v * s - THICK * c, v * c + THICK * s + raise)
  const outline = SHAPE.map((q): Point => [q.u, q.v])
  return {
    body: closed(hull([...outline.map(face), ...outline.map(behind)])),
    face: closed(outline.map(face)),
    art: WIDGETS[i].map((path) => open(path.map(face))).join(''),
  }
}

/** The convex hull of screen points. */
function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: Point[]) => {
    const out: Point[] = []
    for (const p of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop()
      out.push(p)
    }
    return out.slice(0, -1)
  }
  return [...half(sorted), ...half([...sorted].reverse())]
}

/** The tray never moves: `far` is painted before the tiles and `near` after them. */
function tray() {
  const outer = rounded(X0, Y0, X1, Y1, 8)
  const inner = rounded(X0 + RIM, Y0 + RIM, X1 - RIM, Y1 - RIM, 8 - RIM)
  const at = (ring: Sample[], z: number) => ring.map((q) => project(q.u, q.v, z))
  // The half of a ring facing the viewer, as one run from left to right.
  const side = (ring: Sample[], front: boolean) => {
    const keep = (q: Sample) => q.nu + q.nv >= -1e-6 === front
    const start = ring.findIndex((q, k) => keep(q) && !keep(ring[(k + ring.length - 1) % ring.length]))
    const run = [...ring.slice(start), ...ring.slice(0, start)]
    return run.slice(0, run.findIndex((q) => !keep(q)))
  }
  const leftToRight = (points: Point[]) => (points[0][0] <= points[points.length - 1][0] ? points : [...points].reverse())
  const slots = (x0: number, x1: number) =>
    Array.from({ length: N }, (_, i) => [-1.4, 1.4].map((d) => open([project(x0, i * GAP + d, WALL), project(x1, i * GAP + d, WALL)])).join('')).join('')

  const rim = leftToRight(at(side(inner, true), WALL))
  const top = leftToRight(at(side(outer, true), WALL))
  const foot = leftToRight(at(side(outer, true), 0))
  const middle = (X0 + X1) / 2
  const pull = rounded(middle - 11, 6, middle + 11, 12, 3, 5).map((q) => project(q.u, Y1, q.v))

  return {
    shadow: open(at(side(outer, true), -12)),
    far: [
      { d: closed(hull([...at(outer, 0), ...at(outer, WALL)])), tone: 'edge' },
      { d: closed(at(inner, WALL)), tone: 'mid' },
      { d: open(at(side(inner, false), 2.5)), tone: 'lo' },
      { d: slots(X0, X0 + RIM), tone: 'lo' },
    ],
    near: [
      { d: closed([...rim, top[top.length - 1], ...[...foot].reverse(), top[0]]), tone: 'none' },
      { d: open(top), tone: 'lo' },
      { d: open(rim), tone: 'mid' },
      { d: open([top[0], ...foot, top[top.length - 1]]), tone: 'edge' },
      { d: slots(X1 - RIM, X1), tone: 'lo' },
      { d: closed(pull), tone: 'mid' },
    ],
  }
}
const TRAY = tray()
const RESTING = LEAN.map((angle, i) => tile(i, angle, PROUD[i]))

// Picking tests fixed strips along the resting top edges, so a tile moving out from under the pointer cannot change the choice.
const crest = (i: number) => project(W / 2, i * GAP + H * Math.sin((-12 * Math.PI) / 180), H * Math.cos((-12 * Math.PI) / 180))
const C0 = crest(0)
const ALONG: Point = [crest(1)[0] - C0[0], crest(1)[1] - C0[1]]
const ACROSS = project(1, 0, 0)

function pick([x, y]: Point): number {
  const qx = x - C0[0]
  const qy = y - C0[1]
  const det = ALONG[0] * ACROSS[1] - ALONG[1] * ACROSS[0]
  const s = (qx * ACROSS[1] - qy * ACROSS[0]) / det
  const r = (ALONG[0] * qy - ALONG[1] * qx) / det
  if (Math.abs(r) > W / 2 + 6 || s < -0.6 || s > N - 0.4) return -1
  return Math.min(N - 1, Math.max(0, Math.round(s)))
}

/** The frame holds every pose, including a tile raised all the way. */
function frame(lift: number) {
  const points: Point[] = []
  for (const x of [X0, X1])
    for (const y of [Y0, Y1]) points.push(project(x, y, -12), project(x, y, WALL))
  points.push(project(0, 0, H + lift), project(W, 0, H + lift), project(0, -H * 0.4, H), project(W, (N - 1) * GAP, H + Math.max(lift, PROUD[FIRST])))
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const pad = 14
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2]
}

/** cubic-bezier(0.32, 0.72, 0, 1), solved by halving. */
function ease(t: number) {
  if (t <= 0) return 0
  if (t >= 1) return 1
  let low = 0
  let high = 1
  let u = t
  for (let k = 0; k < 24; k++) {
    u = (low + high) / 2
    if (3 * u * (1 - u) * (1 - u) * 0.32 + u * u * u < t) low = u
    else high = u
  }
  return 3 * u * (1 - u) * (1 - u) * 0.72 + 3 * u * u * (1 - u) + u * u * u
}

type Motion = { from: [number, number]; to: [number, number]; at: [number, number]; start: number }

export type LineRackProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'color'> & {
  /** Colour of the chosen tile, as a hex value. The line colour when left out. */
  accent?: string
  /** Colour of the lines, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** Colour inside the shapes, which should match the background behind the drawing. */
  surface?: string
  /** How far the chosen tile rises. */
  lift?: number
  /** Delay between neighbouring tiles, in milliseconds. */
  stagger?: number
  /** Walks through the tiles by itself until someone uses it. */
  autoplay?: boolean
  /** Names the chosen component in the corner. */
  showLabel?: boolean
}

const tone = { edge: 'var(--rack-edge)', mid: 'var(--rack-mid)', lo: 'var(--rack-lo)', none: 'none' } as const

export function LineRack({ accent, color, surface, lift = 30, stagger = 40, autoplay = true, showLabel = true, className, style, ...props }: LineRackProps) {
  const root = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const groups = useRef<(SVGGElement | null)[]>([])
  const motions = useRef<Motion[]>(LEAN.map((angle, i) => ({ from: [angle, PROUD[i]], to: [angle, PROUD[i]], at: [angle, PROUD[i]], start: 0 })))
  const raf = useRef(0)
  const chosen = useRef(-1)
  const step = useRef(0)
  const [active, setActive] = useState(-1)
  const [held, setHeld] = useState(false)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root)
  const raise = Math.min(60, Math.max(0, lift))
  const view = frame(raise)
  const playing = autoplay && motionSafe && onScreen && !held

  const draw = useCallback((i: number) => {
    const paths = groups.current[i]?.children
    if (!paths) return
    const next = tile(i, ...motions.current[i].at)
    paths[0].setAttribute('d', next.body)
    paths[1].setAttribute('d', next.face)
    paths[2].setAttribute('d', next.art)
  }, [])

  const run = useCallback(() => {
    if (raf.current) return
    const tick = () => {
      const now = performance.now()
      let moving = false
      motions.current.forEach((motion, i) => {
        const t = (now - motion.start) / DURATION
        const k = ease(t)
        const at: [number, number] = [motion.from[0] + (motion.to[0] - motion.from[0]) * k, motion.from[1] + (motion.to[1] - motion.from[1]) * k]
        if (t < 1) moving = true
        if (at[0] === motion.at[0] && at[1] === motion.at[1]) return
        motion.at = at
        draw(i)
      })
      raf.current = moving ? requestAnimationFrame(tick) : 0
    }
    raf.current = requestAnimationFrame(tick)
  }, [draw])

  const select = useCallback(
    (next: number) => {
      const from = next >= 0 ? next : chosen.current
      if (next === chosen.current) return
      chosen.current = next
      setActive(next)
      const now = performance.now()
      motions.current.forEach((motion, i) => {
        const to: [number, number] = next < 0 ? [LEAN[i], PROUD[i]] : [i < next ? BACK : i > next ? FWD : 0, i === next ? raise : 0]
        motion.from = motion.at
        motion.to = to
        motion.start = now + Math.abs(i - from) * stagger
        if (motionSafe) return
        motion.at = to
        draw(i)
      })
      if (motionSafe) run()
    },
    [draw, motionSafe, raise, run, stagger],
  )

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      raf.current = 0
    },
    [],
  )

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => select(TOUR[step.current++ % TOUR.length]), BEAT)
    return () => clearInterval(timer)
  }, [playing, select])

  const point = (event: React.PointerEvent) => {
    const rect = svg.current!.getBoundingClientRect()
    const scale = Math.min(rect.width / view[2], rect.height / view[3])
    if (!scale) return
    setHeld(true)
    select(
      pick([
        view[0] + view[2] / 2 + (event.clientX - rect.left - rect.width / 2) / scale,
        view[1] + view[3] / 2 + (event.clientY - rect.top - rect.height / 2) / scale,
      ]),
    )
  }

  const release = () => {
    setHeld(false)
    select(-1)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const at = chosen.current
    const next = {
      ArrowRight: at < 0 ? N - 1 : Math.max(0, at - 1),
      ArrowDown: at < 0 ? N - 1 : Math.max(0, at - 1),
      ArrowLeft: at < 0 ? N - 1 : Math.min(N - 1, at + 1),
      ArrowUp: at < 0 ? N - 1 : Math.min(N - 1, at + 1),
      Home: N - 1,
      End: 0,
      Escape: -1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setHeld(true)
    select(next)
  }

  const lit = active < 0 ? FIRST : active
  const paint = { fill: 'var(--rack-plate)', vectorEffect: 'non-scaling-stroke' } as const
  const trayPath = (part: { d: string; tone: string }, key: number) => (
    <path key={key} d={part.d} {...paint} style={part.d.endsWith('Z') ? undefined : { fill: 'none' }} stroke={tone[part.tone as keyof typeof tone]} />
  )

  return (
    <div
      {...props}
      ref={root}
      role="group"
      tabIndex={0}
      aria-label="Component rack. Use the arrow keys to pick a tile."
      data-slot="line-rack"
      className={cn('relative aspect-[5/4] w-full touch-pan-y rounded-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-current', className)}
      style={
        {
          '--rack-ink': color || 'currentColor',
          '--rack-plate': surface || 'var(--code, var(--background, Canvas))',
          '--rack-edge': 'color-mix(in srgb, var(--rack-ink) 62%, var(--rack-plate))',
          '--rack-mid': 'color-mix(in srgb, var(--rack-ink) 48%, var(--rack-plate))',
          '--rack-lo': 'color-mix(in srgb, var(--rack-ink) 28%, var(--rack-plate))',
          '--rack-hi': accent || 'var(--rack-ink)',
          ...style,
        } as React.CSSProperties
      }
      onPointerMove={(event) => (point(event), props.onPointerMove?.(event))}
      onPointerDown={(event) => (point(event), props.onPointerDown?.(event))}
      onPointerLeave={(event) => (release(), props.onPointerLeave?.(event))}
      onBlur={(event) => (release(), props.onBlur?.(event))}
      onKeyDown={(event) => (onKeyDown(event), props.onKeyDown?.(event))}
    >
      <svg ref={svg} aria-hidden="true" viewBox={view.map(n2).join(' ')} strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} className="absolute inset-0 h-full w-full">
        <path d={TRAY.shadow} fill="none" stroke={tone.lo} vectorEffect="non-scaling-stroke" opacity={0.6} />
        {TRAY.far.map(trayPath)}
        {RESTING.map((paths, i) => {
          const on = i === lit
          return (
            <g
              key={i}
              data-tile={i}
              ref={(node) => {
                groups.current[i] = node
              }}
            >
              <path d={paths.body} {...paint} stroke={on ? 'var(--rack-hi)' : tone.edge} />
              <path d={paths.face} {...paint} fill="none" stroke={tone.lo} />
              <path d={paths.art} {...paint} fill="none" stroke={on ? 'var(--rack-hi)' : tone.mid} />
            </g>
          )
        })}
        {TRAY.near.map(trayPath)}
      </svg>
      {showLabel && (
        <span role="status" aria-live={held ? 'polite' : 'off'} className="pointer-events-none absolute top-3 right-3 font-mono text-xs">
          {active < 0 ? 'rest' : NAMES[active]}
        </span>
      )}
    </div>
  )
}
