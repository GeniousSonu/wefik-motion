'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, flatDot, mk, place, pointer, prism, proj, put, reducedMotion, register, rings, seg, solid, unproj, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A board of pins. The pointer raises those it passes, and they sink back slowly, leaving its trail. */
const NX = 11, NY = 8, P0 = 14, HIGH = 30

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.6)
  fit(C, [[-6, -6, -10], [NX * P0 + 6, NY * P0 + 6, -10], [NX * P0 + 6, -6, 0], [-6, NY * P0 + 6, 0], [0, 0, HIGH]], 200, 166)
  const P = proj(C), front = facing(C)
  let fade = value, over: Point | null = null

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-6, -6, NX * P0 + 6, NY * P0 + 6, 10, 2.2)
  put(solid(g), prism(P, front, br, bi, -10, 0))

  const pins: { x: number; y: number; base: number; e: number; stem: SVGPathElement; head: SVGEllipseElement }[] = []
  for (let s = 0; s <= NX + NY - 2; s++)
    for (let i = 0; i < NX; i++) {
      const j = s - i
      if (j < 0 || j >= NY) continue
      // At rest the pins stand in a slow wave across the board.
      const base = 3 + 7 * Math.max(0, Math.sin((i + j * 0.8) * 0.62))
      const stem = mk('path', { class: 'nf lo' }, g)
      pins.push({ x: (i + 0.5) * P0, y: (j + 0.5) * P0, base, e: 0, stem, head: flatDot(g, C, 2.6, 'dot off') })
    }

  const reach = (x: number, y: number) => (over ? Math.max(0, 1 - Math.hypot(x - over[0], y - over[1]) / 46) : 0)

  const B = register(stage, (dt) => {
    let moving = false
    for (const p of pins) {
      const lift = reach(p.x, p.y)
      p.e = reducedMotion() ? lift : Math.max(lift, p.e - dt * fade)
      if (p.e > lift) moving = true
      const h = p.base + (HIGH - p.base) * p.e
      p.stem.setAttribute('d', seg(P(p.x, p.y, 0), P(p.x, p.y, h)))
      place(p.head, P(p.x, p.y, h))
      p.head.setAttribute('class', p.e > 0.6 ? 'dot' : p.e > 0.15 || p.base > 9 ? 'dot m' : 'dot off')
    }
    return moving
  })
  bag.add(B.unregister)
  read.textContent = 'rest'

  bag.add(pointer(stage, {
    move: (p) => {
      over = unproj(C, p[0], p[1], HIGH / 2)
      read.textContent = `pin ${clamp(Math.floor(over[0] / P0), 0, NX - 1) + 1}·${clamp(Math.floor(over[1] / P0), 0, NY - 1) + 1}`
      B.wake()
    },
    leave: () => { over = null; read.textContent = 'rest'; B.wake() },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { fade = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[120, 160], [200, 130], [280, 165], [200, 200], null]

export function LinePins(props: LineFigureProps) {
  return <LineFigure {...props} name="Line pins" mount={mount} range={[1.6, 0.7, 0.25]} tour={tour} />
}
