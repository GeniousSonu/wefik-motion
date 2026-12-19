'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, circ, clamp, disposer, facing, fit, mk, open, pointer, poly, prism, proj, put, register, rings, rrect, solid, spring, stepS, unproj, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A dock of app blocks. Those near the pointer swell and rise. */
const N = 7, PITCH = 30, BASE = 18, TALL = 14, EXT = N * PITCH
const RUNNING = 2

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.32)
  fit(C, [[-10, -22, -12], [EXT + 10, 22, -12], [EXT + 10, -22, 0], [-10, 22, 0], [0, 0, TALL * 3]], 200, 166)
  const P = proj(C), front = facing(C)
  let gain = value, at: number | null = null

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-10, -22, EXT + 10, 22, 14, 2.4)
  put(solid(g), prism(P, front, br, bi, -12, 0))

  const apps = Array.from({ length: N }, (_, k) => {
    const x = (k + 0.5) * PITCH, rest = k === RUNNING ? 0.45 : 0
    const el = solid(g)
    return { x, k, rest, sp: spring(rest), el, art: mk('path', { class: 'nf' }, el.g) }
  })

  /** What is on each lid, in units of half the block's side. */
  function lid(k: number, x: number, s: number, z: number) {
    const ring = (r: ReturnType<typeof circ>) => poly(r.map((q) => P(x + q.u * s, q.v * s, z)))
    const line = (a: number, b: number, c: number, d: number) => open([P(x + a * s, b * s, z), P(x + c * s, d * s, z)])
    return [
      () => ring(circ(0.45, 24)),
      () => ring(rrect(-0.45, -0.45, 0.45, 0.45, 0.14)),
      () => [-0.35, 0, 0.35].map((v) => line(-0.45, v, 0.45, v)).join(''),
      () => ring(circ(0.5, 24)) + ring(circ(0.2, 16)),
      () => [-0.3, 0.3].map((v) => ring(rrect(-0.45, v - 0.18, 0.45, v + 0.18, 0.18))).join(''),
      () => [-0.3, 0.3].flatMap((u) => [-0.3, 0.3].map((v) => ring(rrect(u - 0.18, v - 0.18, u + 0.18, v + 0.18, 0.08)))).join(''),
      () => line(-0.4, -0.4, 0.4, 0.4) + line(-0.4, 0.4, 0.4, -0.4),
    ][k]()
  }

  const B = register(stage, (dt) => {
    let moving = false
    for (const a of apps) {
      if (stepS(a.sp, dt)) moving = true
      const m = clamp(a.sp.x, 0, 1), s = (BASE / 2) * (1 + m * gain), h = TALL * (1 + m * gain * 2.2)
      const [r, i] = rings(a.x - s, -s, a.x + s, s, s * 0.45, 2)
      put(a.el, prism(P, front, r, i, 2 + m * 8, 2 + m * 8 + h))
      a.art.setAttribute('d', lid(a.k, a.x, s, 2 + m * 8 + h))
    }
    return moving
  })
  bag.add(B.unregister)

  function retarget() {
    const pick = at === null ? RUNNING : clamp(Math.floor(at / PITCH), 0, N - 1)
    for (const a of apps) {
      a.sp.t = at === null ? a.rest : Math.max(0, 1 - Math.abs(a.x - at) / (PITCH * 2.4))
      for (const el of [a.el.sil, a.art]) el.classList.toggle('hi', a.k === pick)
    }
    read.textContent = at === null ? 'rest' : `app ${pick + 1}`
    B.wake()
  }
  retarget()
  bag.add(pointer(stage, { move: (p: Point) => { at = clamp(unproj(C, p[0], p[1], TALL)[0], 0, EXT); retarget() }, leave: () => { at = null; retarget() } }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { gain = v; B.wake() }, destroy: bag.dispose }
}

const tour: Stop[] = [[120, 120], [200, 160], [280, 200], null]

export function LineDock(props: LineFigureProps) {
  return <LineFigure {...props} name="Line dock" mount={mount} range={[0.3, 0.55, 0.8]} tour={tour} />
}
