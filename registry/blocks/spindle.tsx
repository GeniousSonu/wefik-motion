'use client'

import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

type Point = [number, number, number]
type Thread = { a: number; r: number; p: number; q: number; f: number; v: number; c: string; w: number; late: number }
type Lamp = { p: Point; c: string; s: number; f: number }

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// The threads are dealt from a fixed seed, so every visit and every server render gets the same ones.
let seed = 7
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const hues = ['#8a3dff', '#c239d8', '#ff4f8b', '#4a6bff', '#ffb057', '#ffe9d6', '#b98cff', '#3fc7d6', '#ff7a4d', '#f3c9ff', '#ffd9a8']
const threads: Thread[] = Array.from({ length: 340 }, (_, i) => ({
  a: random() * 6.283,
  r: random() ** 0.55,
  p: random() * 6.283,
  q: random() * 6.283,
  f: 1.1 + random() * 2.2,
  v: 0.35 + random() * 0.8,
  c: hues[i % hues.length],
  w: i % 11 === 0 ? 4 + random() * 4 : 0.7 + random() * 1.7,
  late: random() * 0.35,
}))

// The loom lies along the x axis, from its mouth to its far end.
const MOUTH = -2.15
const END = 2.2
/** The hull's outline: a wide trumpet mouth narrowing to a waist. */
const hull = (x: number) => 0.33 + 0.5 * clamp((-0.55 - x) / 1.6) ** 2.1 + 0.04 * clamp((x - 1.2) / 0.7)

/**
 * Where a strand is at position x along the loom. Each is one unbroken line: it curls loosely
 * outside, runs through every collar inside the hull, then gathers into the beam.
 */
export function strand(index: number, x: number, time: number): Point {
  const t = threads[index]
  const spin = t.a + Math.sin(time * 0.11 + t.p) * 0.25
  const hold = 0.86 * t.r
  if (x < MOUTH) {
    const far = clamp((MOUTH - x) / 4.6)
    const radius = hull(MOUTH) * hold + far ** 1.15 * 2.5 * t.r
    const curl = far ** 0.8 * 0.34
    const u = x * t.f + time * t.v + t.p
    const a = spin - far * 1.1
    return [x + Math.sin(u * 1.6 + t.q) * curl * 0.3, Math.cos(a) * radius + (Math.sin(u) + 0.3 * Math.sin(u * 2.1 + t.q)) * curl, Math.sin(a) * radius + Math.cos(u * 0.9 + t.q) * curl]
  }
  if (x < END) {
    const radius = hull(x) * hold
    const a = spin + (x - MOUTH) * 0.75
    return [x, Math.cos(a) * radius, Math.sin(a) * radius]
  }
  const out = smooth(clamp((x - END) / 1.3))
  const radius = mix(hull(END) * hold, (0.06 + (x - END) * 0.06) * t.r, out)
  const a = spin + (END - MOUTH) * 0.75
  return [x, Math.cos(a) * radius + Math.sin(x * 3 - time * 5 + t.p) * 0.012 * out, Math.sin(a) * radius]
}

const around = (x: number, radius: number, angle: number): Point => [x, Math.cos(angle) * radius, Math.sin(angle) * radius]
const ring = (x: number, radius: number, sides: number) => Array.from({ length: sides }, (_, i) => around(x, radius, (i / sides) * 6.283))

const collars = [[MOUTH, 0.1, 0.04], [-0.7, 0.15, 0.07], [0.22, 0.17, 0.08], [1.16, 0.15, 0.08]]

/** The loom itself: a lattice hull with four collars, and a thin tall sail at the far end. */
function assemble() {
  const faces: Point[][] = []
  const rods: [Point, Point, number][] = []
  const lamps: Lamp[] = []
  const box = (x0: number, x1: number, y: number, z: number) => {
    const corner = ([i, j, k]: number[]): Point => [i ? x1 : x0, j ? y : -y, k ? z : -z]
    for (const face of [['000', '010', '011', '001'], ['100', '110', '111', '101'], ['000', '100', '110', '010'], ['001', '101', '111', '011'], ['000', '100', '101', '001'], ['010', '110', '111', '011']]) {
      faces.push(face.map((bits) => corner([...bits].map(Number))))
    }
  }
  for (const [x, width, extra] of collars) {
    const a = ring(x, hull(x) + extra, 22)
    const b = ring(x + width, hull(x + width) + extra, 22)
    for (let i = 0; i < 22; i++) faces.push([a[i], a[(i + 1) % 22], b[(i + 1) % 22], b[i]])
    for (const edge of [x, x + width]) {
      for (let i = 0; i < 22; i++) rods.push([around(edge, hull(edge) + extra + 0.015, (i / 22) * 6.283), around(edge, hull(edge) + extra + 0.015, ((i + 1) / 22) * 6.283), 2.2])
    }
    for (let i = 0; i < 11; i++) {
      const angle = (i / 11) * 6.283
      lamps.push({ p: around(x + width / 2, hull(x) + extra + 0.05, angle), c: '255,214,170', s: 2, f: angle * 3 + x })
      rods.push([around(x, hull(x), angle), around(x + width / 2, hull(x) + extra + 0.09, angle), 1.3])
    }
  }
  for (let s = 0; s < 18; s++) {
    const x0 = mix(MOUTH, 1.8, s / 18)
    const x1 = mix(MOUTH, 1.8, (s + 1) / 18)
    const r0 = hull(x0)
    const r1 = hull(x1)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283
      const b = ((i + 1) / 14) * 6.283
      rods.push([around(x0, r0, a), around(x1, r1, a), 1.7], [around(x0, r0, a), around(x0, r0, b), 1])
      if ((s + i) % 2) rods.push([around(x0, r0, a), around(x1, r1, b), 0.7])
      rods.push([around(x0, r0 * 0.72, a), around(x1, r1 * 0.72, a), 0.5])
    }
  }
  box(1.82, 1.96, 0.9, 0.3)
  box(1.84, 1.94, 1.3, 0.13)
  box(1.97, 2.45, 0.34, 0.3)
  box(1.72, 1.8, 0.5, 0.2)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283 + 0.39
    rods.push([around(1.22, hull(1.22), a), [1.8, Math.cos(a) * 0.86, Math.sin(a) * 0.34], 2.6], [around(1.5, hull(1.5), a), [1.8, Math.cos(a) * 0.6, Math.sin(a) * 0.25], 1.2])
  }
  for (let i = -6; i <= 6; i++) {
    const y = i * 0.19
    const z = Math.abs(y) > 0.9 ? 0.14 : 0.31
    rods.push([[1.81, y, -z], [1.81, y, z], 1.2])
  }
  for (const side of [-1, 1]) {
    for (let i = 1; i < 7; i++) lamps.push({ p: [1.8, side * i * 0.19, -0.31], c: '170,200,255', s: 1.3, f: i * side })
  }
  return { faces, rods, lamps }
}
const loom = assemble()
const struts = new Map<number, [Point, Point, number][]>()
for (const rod of loom.rods) struts.set(rod[2], [...(struts.get(rod[2]) ?? []), rod])

type View = { width: number; height: number; middle: number; scale: number }
type Layers = { light: HTMLCanvasElement; soft: HTMLCanvasElement; wide: HTMLCanvasElement }

// A fixed view, a little off side-on so the collars read as rings.
const cy = Math.cos(-0.27)
const sy = Math.sin(-0.27)
const cp = Math.cos(0.035)
const sp = Math.sin(0.035)

function glow(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, stops: [number, string][]) {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  for (const [offset, colour] of stops) gradient.addColorStop(offset, colour)
  c.fillStyle = gradient
  c.beginPath()
  c.arc(0, 0, 1, 0, 6.284)
  c.fill()
  c.restore()
}

/** Draws one frame. `now` and `surges` are milliseconds on the block's own clock, which stops when the motion does. */
function paint(g: CanvasRenderingContext2D, layers: Layers, view: View, now: number, time: number, age: number, surges: number[]) {
  const { width: W, height: H, middle: MID, scale } = view
  const { light, soft, wide } = layers
  const L = light.getContext('2d')!
  const S = soft.getContext('2d')!
  const Wd = wide.getContext('2d')!
  const project = (...[x, y, z]: Point) => {
    const x1 = x * cy + z * sy
    const z1 = z * cy - x * sy
    const y1 = y * cp - z1 * sp
    const z2 = z1 * cp + y * sp
    const f = (scale * 11) / (11 + z2)
    return [W * (W < 700 ? 0.51 : 0.55) + x1 * f, MID + y1 * f, z2, f] as const
  }
  const trace = (c: CanvasRenderingContext2D, points: Point[]) => {
    points.forEach((point, i) => {
      const [x, y] = project(...point)
      if (i) c.lineTo(x, y)
      else c.moveTo(x, y)
    })
  }
  // Lines of one colour are stroked together: the number of strokes is what costs, far more than their length.
  const gather = (into: Map<string, Point[][]>, colour: string, points: Point[]) => {
    const lines = into.get(colour)
    if (lines) lines.push(points)
    else into.set(colour, [points])
  }
  const strokeAll = (c: CanvasRenderingContext2D, lines: Map<string, Point[][]>, width: number, alpha: number) => {
    c.lineWidth = width
    c.globalAlpha = alpha
    for (const [colour, group] of lines) {
      c.strokeStyle = colour
      c.beginPath()
      for (const points of group) trace(c, points)
      c.stroke()
    }
  }
  const built = smooth(clamp((age - 0.5) / 1.3))
  const arrive = smooth(clamp((age - 1.1) / 2.2))
  const ignite = smooth(clamp((age - 2.7) / 1.3))
  // A surge swells as it reaches the loom, then dies away.
  const boost = surges.reduce((most, from) => Math.max(most, Math.exp(-((((now - from) / 1000 - 0.55) * 2.6) ** 2))), 0)
  const power = ignite * (1 + boost * 0.9) * (1 + Math.sin(time * 9) * 0.015 + Math.sin(time * 2.3) * 0.03)
  const fine = Math.min(1, scale / 100 + 0.2)
  const run = (index: number, from: number, to: number, step: number) => {
    const points: Point[] = []
    for (let x = from; x <= to + 0.001; x += step) points.push(strand(index, x, time))
    return points
  }

  g.globalCompositeOperation = 'source-over'
  g.globalAlpha = 1
  g.clearRect(0, 0, W, H)
  g.globalCompositeOperation = 'lighter'
  L.setTransform?.(light.width / W, 0, 0, light.height / H, 0, 0)
  L.clearRect(0, 0, W, H)
  L.globalCompositeOperation = 'lighter'
  L.lineCap = 'round'

  // The strands: they arrive from the left, then carry on through the loom once it lights.
  const tail = mix(MOUTH, 11, ignite)
  const hot = surges.map((from) => -7 + ((now - from) / 1000) * 9)
  // Out in the open the threads keep three thicknesses; inside the hull they are fainter, so they stay separate there.
  const open = [1.1, 2, 6].map(() => new Map<string, Point[][]>())
  const inside = new Map<string, Point[][]>()
  const beads = new Map<string, Point[][]>()
  const surging = new Map<string, Point[][]>()
  for (const [index, thread] of threads.entries()) {
    const reach = clamp(arrive * 1.35 - thread.late)
    if (reach <= 0) continue
    const to = ignite > 0 ? tail : mix(-7.1, MOUTH, reach)
    const points: Point[] = []
    for (let x = -7.1; x <= to; x += x < MOUTH ? 0.2 : 0.32) points.push(strand(index, x, time))
    if (points.length < 2) continue
    const cut = points.findIndex((point) => point[0] > MOUTH)
    gather(open[thread.w > 3.5 ? 2 : thread.w > 1.5 ? 1 : 0], thread.c, cut < 0 ? points : points.slice(0, cut + 1))
    if (cut >= 0) gather(inside, thread.c, points.slice(cut))
    // A bead of light running along each thread, and every surge that passes.
    const bead = (into: Map<string, Point[][]>, colour: string, at: number, half: number) => {
      if (at > to || at < -7) return
      const bit: Point[] = []
      for (let k = 0; k <= 6; k++) bit.push(strand(index, Math.min(to, at - half + (k * half) / 3), time))
      gather(into, colour, bit)
    }
    bead(beads, thread.c, -7 + ((time * thread.v * 2.2 + thread.p * 3) % 14), 0.3)
    for (const at of hot) bead(surging, '#fff4e4', at, 0.7)
  }
  strokeAll(L, open[0], 1.1 * fine, 0.26)
  strokeAll(L, open[1], 2 * fine, 0.26)
  strokeAll(L, open[2], 6 * fine, 0.07)
  strokeAll(L, inside, 1.5 * fine, 0.09)
  strokeAll(L, beads, 2, 0.34)
  strokeAll(L, surging, 3, 0.85)
  L.globalAlpha = 1

  // Light: rays out of the mouth, the glow in the hull and the beam leaving the far end.
  const mouth = project(MOUTH, 0, 0)
  const end = project(END, 0, 0)
  const far = project(10, 0, 0)
  const span = Math.hypot(end[0] - mouth[0], end[1] - mouth[1])
  const reach = Math.hypot(far[0] - mouth[0], far[1] - mouth[1])
  const unit = mouth[3]
  L.save()
  L.translate(mouth[0], mouth[1])
  L.rotate(Math.atan2(end[1] - mouth[1], end[0] - mouth[0]))
  for (const [angle, width, strength] of [[-2.66, 0.07, 0.2], [-2.9, 0.05, 0.13], [2.62, 0.06, 0.14], [2.95, 0.09, 0.1], [-2.42, 0.03, 0.09]]) {
    const length = unit * 3.6
    const ray = L.createRadialGradient(0, 0, 0, 0, 0, length)
    ray.addColorStop(0, `rgba(255,224,190,${strength * power})`)
    ray.addColorStop(1, 'rgba(255,200,170,0)')
    L.fillStyle = ray
    L.beginPath()
    L.moveTo(0, 0)
    L.arc(0, 0, length, angle - width + Math.sin(time * 0.3 + angle) * 0.02, angle + width)
    L.fill()
  }
  glow(L, 0, 0, unit * 0.75 * (1 + boost), unit * 0.6 * (1 + boost), [[0, `rgba(255,248,236,${0.5 * clamp(power)})`], [0.3, `rgba(255,220,188,${0.2 * power})`], [1, 'rgba(160,90,200,0)']])
  glow(L, span * 0.5, 0, span * 0.75, unit * 0.2 * (1 + boost * 0.6), [[0, `rgba(255,234,208,${0.28 * clamp(power)})`], [1, 'rgba(255,180,120,0)']])
  glow(L, reach, 0, reach - span * 0.7, unit * 0.34 * (1 + boost), [[0, `rgba(255,226,222,${0.62 * ignite})`], [0.35, `rgba(255,214,206,${0.34 * ignite})`], [1, 'rgba(200,140,220,0)']])
  glow(L, span * 0.4, 0, span * 0.95, unit * 1.05 * (1 + boost * 0.5), [[0, `rgba(255,214,166,${0.3 * power})`], [1, 'rgba(255,170,110,0)']])
  L.restore()
  g.globalAlpha = 1
  g.drawImage(light, 0, 0, W, H)

  // The loom sits over the light, dark, and is washed out where the glow is strongest.
  g.globalCompositeOperation = 'source-over'
  g.lineCap = 'round'
  g.strokeStyle = `rgb(${28 + 120 * clamp(power)},${20 + 80 * clamp(power)},${20 + 56 * clamp(power)})`
  g.globalAlpha = (1 - 0.2 * clamp(power)) * built
  // Struts of one thickness are a single stroke.
  for (const [width, rods] of struts) {
    g.lineWidth = (width * scale) / 125
    g.beginPath()
    for (const [from, to] of rods) {
      const a = project(...from)
      const b = project(...to)
      g.moveTo(a[0], a[1])
      g.lineTo(b[0], b[1])
    }
    g.stroke()
  }
  const faces = loom.faces.map((face) => {
    const corners = face.map((point) => project(...point))
    return { corners, depth: corners.reduce((sum, corner) => sum + corner[2], 0) / 4 }
  })
  faces.sort((a, b) => b.depth - a.depth)
  g.globalAlpha = (1 - 0.12 * clamp(power)) * built
  for (const { corners, depth } of faces) {
    g.beginPath()
    corners.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    const lit = clamp(0.5 - depth * 0.7)
    g.fillStyle = `rgb(${8 + lit * 14 * power},${5 + lit * 7 * power},${7 + lit * 4 * power})`
    g.fill()
    g.lineWidth = 0.6
    g.strokeStyle = `rgba(255,196,140,${0.1 + 0.22 * lit * power})`
    g.stroke()
  }

  g.globalAlpha = 1
  g.globalCompositeOperation = 'lighter'
  const awake = (0.25 + 0.75 * ignite) * built
  for (const lamp of loom.lamps) {
    const [x, y, , size] = project(...lamp.p)
    const alpha = awake * (0.65 + 0.35 * Math.sin(time * 2 + lamp.f * 4))
    const radius = (lamp.s * size) / 130
    for (const [grow, strength] of [[3.2, 0.14], [0.8, 1]]) {
      g.fillStyle = `rgba(${lamp.c},${alpha * strength})`
      g.beginPath()
      g.arc(x, y, radius * grow, 0, 6.284)
      g.fill()
    }
  }

  // Some strands again over the loom, so the light is seen to pass through it.
  if (ignite > 0) {
    g.lineCap = 'round'
    const strands = new Map<string, Point[][]>()
    const sparks = new Map<string, Point[][]>()
    for (let i = 0; i < threads.length; i += 3) {
      const thread = threads[i]
      gather(strands, thread.c, run(i, MOUTH - 0.3, END + 0.7, 0.24))
      const at = -2.4 + ((time * thread.v * 2.2 + thread.p * 3) % 5.2)
      gather(sparks, '#fff1de', run(i, at, at + 0.32, 0.16))
    }
    strokeAll(g, strands, 1.3 * fine, 0.2 * ignite)
    strokeAll(g, sparks, 1.4, 0.6 * ignite)
    // Then the near side of each collar, so the light goes through it rather than across it.
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = 0.8
    for (const [x, width, extra] of collars) {
      const near = ring(x + width / 2, hull(x) + extra, 40).map((point) => project(...point))
      const middle = project(x + width / 2, 0, 0)[2]
      g.beginPath()
      near.forEach((a, i) => {
        const b = near[(i + 1) % 40]
        if ((a[2] + b[2]) / 2 > middle) return
        g.moveTo(a[0], a[1])
        g.lineTo(b[0], b[1])
      })
      g.lineWidth = width * scale * 0.55
      g.strokeStyle = '#1c1210'
      g.stroke()
      g.lineWidth = 1.2
      g.strokeStyle = '#ffcf9a'
      g.stroke()
    }
    g.globalCompositeOperation = 'lighter'
    g.globalAlpha = 1
  }

  // The opening: one line draws across before anything else.
  if (age < 2.4) {
    const x = W * (1 - (1 - clamp(age / 1.4)) ** 3)
    const line = g.createLinearGradient(0, 0, x, 0)
    line.addColorStop(0, 'rgba(255,199,122,0)')
    line.addColorStop(1, `rgba(255,240,220,${1 - clamp((age - 1.6) / 0.8)})`)
    g.globalAlpha = 1
    g.fillStyle = line
    g.fillRect(0, MID - 1, x, 2)
  }

  // Bloom: the light again, small and blurred, laid back over everything.
  for (const [context, surface] of [[S, soft], [Wd, wide]] as const) {
    context.clearRect(0, 0, surface.width, surface.height)
    context.filter = 'blur(3px)'
    context.drawImage(light, 0, 0, surface.width, surface.height)
  }
  g.globalAlpha = 0.4
  g.drawImage(soft, 0, 0, W, H)
  g.globalAlpha = 0.55
  g.drawImage(wide, 0, 0, W, H)
  g.globalAlpha = 1
  if (boost > 0.05) {
    g.fillStyle = `rgba(255,226,196,${boost * 0.16})`
    g.fillRect(0, 0, W, H)
  }
}

type Action = { label: string; href: string }

export type SpindleProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** The name at the top left. */
  brand?: React.ReactNode
  /** Links at the top right. On a phone every other one is hidden. */
  links?: Action[]
  /** The headline, in parts. The first is bright, the rest quieter; on a wide screen they share a line. */
  lines?: React.ReactNode[]
  /** The sentence under the headline. */
  text?: React.ReactNode
  /** The filled button. Pointing at it sends a surge through the loom. */
  primary?: Action | null
  /** The outlined button. */
  secondary?: Action | null
  /** Typeface, as a CSS font-family. */
  font?: string
}

const defaultLinks = ['Product', 'How it works', 'Docs', 'Sign in'].map((label) => ({ label, href: '#' }))
const defaultLines = ['Many threads in.', 'One signal out.']
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)'
const rise = '[animation:wefik-spindle-rise_1s_cubic-bezier(.16,1,.3,1)_backwards] motion-reduce:[animation:none]'
const button = `inline-flex min-h-12 items-center rounded-full border px-4.5 text-sm font-medium whitespace-nowrap transition-[color,background-color,scale] active:scale-97 sm:px-6 ${focus}`
const link = `text-(--ink)/70 transition-colors hover:text-(--ink) ${focus}`

/** A first screen where loose threads of light run through a loom and leave it as one beam. */
export function Spindle({
  brand = 'Spindle',
  links = defaultLinks,
  lines = defaultLines,
  text = 'Spindle weaves your team’s scattered updates into one feed.',
  primary = { label: 'Start weaving', href: '#' },
  secondary = { label: 'See how it works', href: '#' },
  font = 'var(--font-sora, "Sora"), system-ui, sans-serif',
  className,
  style,
  ...props
}: SpindleProps) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const layers = useRef<Layers | null>(null)
  const view = useRef<View | null>(null)
  // The block's own clock. It only runs while the loop does, so pausing freezes everything mid-flight.
  const clock = useRef(0)
  const surges = useRef<number[]>([])
  const [paused, setPaused] = useState(false)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })

  const draw = useCallback(() => {
    const context = canvas.current?.getContext('2d')
    if (!context?.clearRect || !view.current || !layers.current) return
    const now = clock.current
    surges.current = surges.current.filter((from) => now - from < 2200)
    // Without motion, one finished frame: the loom lit and every strand in place.
    paint(context, layers.current, view.current, now, motionSafe ? now / 1000 : 0, motionSafe ? now / 1000 : 99, motionSafe ? surges.current : [])
  }, [motionSafe])

  useEffect(() => {
    const element = root.current
    const surface = canvas.current
    const space = stage.current
    if (!element || !surface || !space) return
    const size = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      const context = surface.getContext('2d')
      if (!width || !height || !context) return
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      surface.width = width * ratio
      surface.height = height * ratio
      context.setTransform?.(ratio, 0, 0, ratio, 0, 0)
      const layer = (divisor: number) => Object.assign(document.createElement('canvas'), { width: Math.ceil(width / divisor), height: Math.ceil(height / divisor) })
      // The threads are drawn at half size: they are most of the work, and the light hides the difference.
      layers.current = { light: layer(2), soft: layer(4), wide: layer(14) }
      // The loom takes whatever room the words leave between them.
      view.current = { width, height, middle: space.offsetTop + space.offsetHeight / 2, scale: Math.min(Math.max(Math.min(width / 11.2, height / 6), Math.min(width / 6, height / 9)), space.offsetHeight / 3.5) }
      draw()
    }
    size()
    const watcher = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(size)
    watcher?.observe(element)
    watcher?.observe(space)
    return () => watcher?.disconnect()
  }, [draw])

  useRafLoop(
    (_, delta) => {
      clock.current += delta
      draw()
    },
    motionSafe && onScreen && !paused,
  )

  const surge = () => {
    if (motionSafe && !paused) surges.current.push(clock.current)
  }

  return (
    <section
      {...props}
      ref={root}
      onPointerDown={(event) => {
        props.onPointerDown?.(event)
        if (!(event.target as Element).closest('a, button')) surge()
      }}
      style={{ '--paper': '#030204', '--ink': '#f4ede4', '--accent': '#ffc77a', fontFamily: font, ...style } as React.CSSProperties}
      className={cn('relative isolate flex min-h-[max(100svh,40rem)] w-full flex-col overflow-hidden bg-(--paper) text-(--ink)', className)}
    >
      <style href="wefik-spindle" precedence="default">{`
        @keyframes wefik-spindle-lift { from { translate: 0 105% } }
        @keyframes wefik-spindle-rise { from { opacity: 0; translate: 0 18px } }
      `}</style>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 -z-10 size-full cursor-crosshair" />
      {/* A soft shade, so the words stay readable where the threads fan down behind them. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-linear-to-t from-(--paper) via-(--paper)/70 via-60% to-transparent" />

      <header className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between gap-4 px-5 text-sm md:px-12">
        <div className="flex items-center gap-2 text-xl font-semibold tracking-tight whitespace-nowrap">
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="fill-none stroke-(--accent) stroke-[1.8]" strokeLinecap="round">
            <path d="M1 4C9 4 9 11 13 11M1 11h20M1 18c8 0 8-7 12-7" />
          </svg>
          {brand}
        </div>
        <div className="flex items-center gap-4 whitespace-nowrap md:gap-8">
          <nav aria-label="Main" className="flex items-center gap-4 md:gap-8">
            {links.map((item) => (
              <a key={item.label} href={item.href} className={cn(link, 'py-3 max-md:even:hidden')}>
                {item.label}
              </a>
            ))}
          </nav>
          {motionSafe && (
            <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className={cn(link, 'min-h-11 cursor-pointer')}>
              {paused ? 'Play' : 'Pause'}
            </button>
          )}
        </div>
      </header>

      {/* The loom takes all the room above the words. */}
      <div ref={stage} className="min-h-60 flex-1" />

      <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 pb-[clamp(2rem,7svh,4.5rem)] text-center">
        <h1 className="text-[clamp(2rem,9.6vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.045em] text-balance md:text-[clamp(2.4rem,min(4.7vw,8svh),4rem)]">
          {lines.map((line, index) => (
            <Fragment key={index}>
              {index > 0 && ' '}
              <span className="block overflow-clip pb-[0.06em] lg:inline-block lg:align-top">
                <span
                  style={{ animationDelay: `${0.35 + index * 0.15}s` }}
                  className={cn('block [animation:wefik-spindle-lift_1.1s_cubic-bezier(.16,1,.3,1)_backwards] motion-reduce:[animation:none]', index > 0 && 'text-(--ink)/70')}
                >
                  {line}
                </span>
              </span>
            </Fragment>
          ))}
        </h1>
        <p className={cn('mt-4 max-w-[36em] leading-relaxed font-light text-balance text-(--ink)/70 [animation-delay:.75s] md:text-lg', rise)}>{text}</p>
        <div className={cn('mt-6 flex flex-wrap justify-center gap-2 [animation-delay:.9s] sm:gap-3 md:mt-8', rise)}>
          {primary && (
            <a href={primary.href} onPointerEnter={surge} onFocus={surge} className={cn(button, 'border-(--ink) bg-(--ink) text-(--paper) hover:border-(--accent) hover:bg-(--accent)')}>
              {primary.label}
            </a>
          )}
          {secondary && (
            <a href={secondary.href} className={cn(button, 'border-(--ink)/15 hover:bg-(--ink)/10')}>
              {secondary.label}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
