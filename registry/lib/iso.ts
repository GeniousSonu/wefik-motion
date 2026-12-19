/*
 * A small isometric line-drawing engine for the Line Animation components.
 * Adapted from @lucasmarkes/hairline, MIT License, Copyright (c) 2026 Lucas Marques.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction,
 * including without limitation the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions: The above copyright notice and this
 * permission notice shall be included in all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
 *
 * World space is x/y on the ground and z up, drawn into a 400 x 320 viewBox.
 * Append shapes back to front: a nearer filled shape covers a farther one.
 * Classes are the whole palette: sil, hi, lo, nf (no fill), fo (fill only), dot, dot m, dot off.
 */
export type Point = [number, number]
export type Sample = { u: number; v: number; nu: number; nv: number }
export type Camera = { az: number; k: number; S: number; ox: number; oy: number }

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const rad = (d: number) => (d * Math.PI) / 180
const r2 = (n: number) => Math.round(n * 100) / 100
export const open = (pts: Point[]) => (pts.length < 2 ? '' : 'M' + pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join('L'))
export const poly = (pts: Point[]) => open(pts) + 'Z'
export const seg = (a: Point, b: Point) => open([a, b])

export const Cam = (azDeg: number, k: number, S: number): Camera => ({ az: rad(azDeg), k, S, ox: 0, oy: 0 })

export function proj(C: Camera) {
  const c = Math.cos(C.az)
  const s = Math.sin(C.az)
  const up = Math.sqrt(1 - C.k * C.k)
  return (x: number, y: number, z: number): Point => [C.ox + C.S * (x * c - y * s), C.oy + C.S * ((x * s + y * c) * C.k - z * up)]
}
export type Projector = ReturnType<typeof proj>

/** The world [x, y] under a screen point, on the plane at height z. */
export function unproj(C: Camera, sx: number, sy: number, z: number): Point {
  const c = Math.cos(C.az)
  const s = Math.sin(C.az)
  const X = (sx - C.ox) / C.S
  const Y = ((sy - C.oy) / C.S + z * Math.sqrt(1 - C.k * C.k)) / C.k
  return [X * c + Y * s, -X * s + Y * c]
}

/** Centres the box of [x, y, z] points on (cx, cy). It never scales. */
export function fit(C: Camera, pts: [number, number, number][], cx: number, cy: number) {
  C.ox = 0
  C.oy = 0
  const P = proj(C)
  const all = pts.map((p) => P(...p))
  const xs = all.map((p) => p[0])
  const ys = all.map((p) => p[1])
  C.ox = cx - (Math.min(...xs) + Math.max(...xs)) / 2
  C.oy = cy - (Math.min(...ys) + Math.max(...ys)) / 2
}

export const facing = (C: Camera) => {
  const s = Math.sin(C.az)
  const c = Math.cos(C.az)
  return (q: Sample) => q.nu * s + q.nv * c >= -1e-6
}

export function rrect(u0: number, v0: number, u1: number, v1: number, r: number, n = 4): Sample[] {
  r = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2))
  const corners = [
    [u1 - r, v1 - r, 0],
    [u0 + r, v1 - r, 90],
    [u0 + r, v0 + r, 180],
    [u1 - r, v0 + r, 270],
  ]
  return corners.flatMap(([cu, cv, from]) =>
    Array.from({ length: n + 1 }, (_, k) => {
      const a = rad(from + (90 * k) / n)
      return { u: cu + r * Math.cos(a), v: cv + r * Math.sin(a), nu: Math.cos(a), nv: Math.sin(a) }
    }),
  )
}

export const circ = (R: number, n = 48): Sample[] =>
  Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2
    return { u: R * Math.cos(a), v: R * Math.sin(a), nu: Math.cos(a), nv: Math.sin(a) }
  })

/** A rounded footprint and its crease ring, inset by b. */
export const rings = (x0: number, y0: number, x1: number, y1: number, r: number, b: number): [Sample[], Sample[]] => [
  rrect(x0, y0, x1, y1, r),
  rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.3, r - b)),
]

/** The convex hull of screen points. */
export function hull(points: Point[]): Point[] {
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

export const ringAt = (P: Projector, ring: Sample[], z: number) => ring.map((q) => P(q.u, q.v, z))

/** The one cyclic run of samples that pass `keep`. */
export function run(ring: Sample[], keep: (q: Sample) => boolean): Sample[] {
  const start = ring.findIndex((q, i) => keep(q) && !keep(ring[(i + ring.length - 1) % ring.length]))
  if (start < 0) return keep(ring[0]) ? ring.slice() : []
  const turned = [...ring.slice(start), ...ring.slice(0, start)]
  const end = turned.findIndex((q) => !keep(q))
  return end < 0 ? turned : turned.slice(0, end)
}

/** A solid from z0 to z1: its silhouette and one crease. */
export function prism(P: Projector, front: (q: Sample) => boolean, ring: Sample[], inner: Sample[] | null, z0: number, z1: number) {
  return {
    sil: poly(hull([...ringAt(P, ring, z1), ...ringAt(P, ring, z0)])),
    crease: inner ? open(ringAt(P, run(inner, front), z1)) : '',
  }
}

export function mk<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> | null, parent?: Element): SVGElementTagNameMap[K] {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
  if (attrs) for (const key in attrs) node.setAttribute(key, String(attrs[key]))
  parent?.appendChild(node)
  return node
}

export type Solid = { g: SVGGElement; sil: SVGPathElement; cr: SVGPathElement }
export function solid(parent: Element): Solid {
  const g = mk('g', {}, parent)
  return { g, sil: mk('path', { class: 'sil' }, g), cr: mk('path', { class: 'nf lo' }, g) }
}
export const put = (el: Solid, paths: { sil: string; crease: string }) => {
  el.sil.setAttribute('d', paths.sil)
  el.cr.setAttribute('d', paths.crease)
}
export const flatDot = (parent: Element, C: Camera, r: number, cls: string) => mk('ellipse', { rx: r2(r * C.S), ry: r2(r * C.S * C.k), class: cls }, parent)
export const place = (el: Element, q: Point) => {
  el.setAttribute('cx', String(r2(q[0])))
  el.setAttribute('cy', String(r2(q[1])))
}

let reduced = false
export const setReducedMotion = (on: boolean) => {
  reduced = on
}
export const reducedMotion = () => reduced

export type Spring = { x: number; v: number; t: number }
export const spring = (x: number): Spring => ({ x, v: 0, t: x })
/** Advances a spring by dt seconds; returns whether it is still moving. */
export function stepS(sp: Spring, dt: number) {
  if (!reduced) {
    const n = Math.max(1, Math.ceil(dt * 240))
    const h = dt / n
    for (let i = 0; i < n; i++) {
      sp.v += (-100 * (sp.x - sp.t) - 18 * sp.v) * h
      sp.x += sp.v * h
    }
    if (Math.abs(sp.x - sp.t) >= 0.01 || Math.abs(sp.v) >= 0.1) return true
  }
  sp.x = sp.t
  sp.v = 0
  return false
}

/** cubic-bezier(0.32, 0.72, 0, 1) */
function ease(t: number) {
  if (t <= 0) return 0
  if (t >= 1) return 1
  let low = 0
  let high = 1
  let u = t
  for (let i = 0; i < 24; i++) {
    u = (low + high) / 2
    if (3 * u * (1 - u) * (1 - u) * 0.32 + u * u * u < t) low = u
    else high = u
  }
  return 3 * u * (1 - u) * (1 - u) * 0.72 + 3 * u * u * (1 - u) + u * u * u
}

export type Tween = { from: number; to: number; t0: number }
export const tween = (v: number): Tween => ({ from: v, to: v, t0: -1e9 })
export const tval = (tw: Tween, now: number) => tw.from + (tw.to - tw.from) * (reduced ? 1 : ease((now - tw.t0) / 700))
export const tset = (tw: Tween, to: number, now: number, delay: number) => {
  if (tw.to === to) return
  tw.from = tval(tw, now)
  tw.to = to
  tw.t0 = now + delay
}
export const tdone = (tw: Tween, now: number) => reduced || now >= tw.t0 + 700

export function disposer() {
  let fns: (() => void)[] = []
  return {
    add: (fn: () => void) => {
      fns.push(fn)
    },
    dispose: () => {
      const all = fns
      fns = []
      all.reverse().forEach((fn) => fn())
    },
  }
}

/** What a figure draws into. The component that hosts it drives the frames and the pointer. */
export type Stage = {
  tick?: (dt: number, now: number) => boolean
  on?: { move: (p: Point) => void; leave: () => void }
  wake: () => void
}
export type Mount = (ctx: { stage: Stage; svg: SVGSVGElement; read: HTMLElement }, value: number) => { set: (value: number) => void; destroy: () => void }
export type Stop = Point | null

export function register(stage: Stage, tick: (dt: number, now: number) => boolean) {
  stage.tick = tick
  tick(0, performance.now())
  return {
    wake: () => stage.wake(),
    unregister: () => {
      stage.tick = undefined
    },
  }
}
export function pointer(stage: Stage, on: NonNullable<Stage['on']>) {
  stage.on = on
  return () => {
    stage.on = undefined
  }
}
