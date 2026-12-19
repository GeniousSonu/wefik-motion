'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, flatDot, mk, place, pointer, prism, proj, put, register, rings, solid, spring, stepS, unproj, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A board of square keys. Keys near the pointer sink, less so the farther away they are. */
const N = 5, PITCH = 23, CAP = 18, UP = 15, EXT = N * PITCH

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.5)
  fit(C, [[-8, -8, -12], [EXT + 8, EXT + 8, -12], [EXT + 8, -8, 0], [-8, EXT + 8, 0], [0, 0, UP]], 200, 166)
  const P = proj(C), front = facing(C)
  let R = value, over: Point | null = null

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-8, -8, EXT + 8, EXT + 8, 11, 2.2)
  put(solid(g), prism(P, front, br, bi, -12, 0))

  const keys: { i: number; j: number; x: number; y: number; ring: ReturnType<typeof rings>[0]; inner: ReturnType<typeof rings>[1]; h0: number; sp: ReturnType<typeof spring>; el: ReturnType<typeof solid>; dot: SVGEllipseElement }[] = []
  // Diagonal by diagonal from the back corner, so appending paints back to front.
  for (let s = 0; s <= 2 * (N - 1); s++)
    for (let i = 0; i < N; i++) {
      const j = s - i
      if (j < 0 || j >= N) continue
      const x = i * PITCH + (PITCH - CAP) / 2, y = j * PITCH + (PITCH - CAP) / 2
      const [ring, inner] = rings(x, y, x + CAP, y + CAP, 4.5, 2.4)
      const h0 = i === 3 && j === 1 ? 5 : UP - ((i + 2 * j) % 3)
      const el = solid(g)
      keys.push({ i, j, x, y, ring, inner, h0, sp: spring(h0), el, dot: flatDot(el.g, C, 1.3, 'dot off') })
    }

  const B = register(stage, (dt) => {
    let moving = false
    for (const k of keys) {
      if (stepS(k.sp, dt)) moving = true
      const h = Math.max(1.5, k.sp.x)
      put(k.el, prism(P, front, k.ring, k.inner, 0, h))
      place(k.dot, P(k.x + CAP / 2, k.y + CAP / 2, h))
    }
    return moving
  })
  bag.add(B.unregister)

  function retarget() {
    const ci = over ? clamp(Math.floor(over[0] / PITCH), 0, N - 1) : 3
    const cj = over ? clamp(Math.floor(over[1] / PITCH), 0, N - 1) : 1
    for (const k of keys) {
      const d = Math.hypot(k.i - ci, k.j - cj)
      k.sp.t = over ? UP - (UP - 3) * Math.max(0, 1 - d / R) : k.h0
      const on = k.i === ci && k.j === cj
      k.el.sil.classList.toggle('hi', on)
      k.dot.setAttribute('class', on ? 'dot' : 'dot off')
    }
    read.textContent = over ? `key ${ci + 1}·${cj + 1}` : 'rest'
    B.wake()
  }
  retarget()
  bag.add(pointer(stage, { move: (p) => { over = unproj(C, p[0], p[1], UP); retarget() }, leave: () => { over = null; retarget() } }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { R = v; if (over) retarget() }, destroy: bag.dispose }
}

const tour: Stop[] = [[150, 150], [200, 175], [250, 150], null]

export function LineKeys(props: LineFigureProps) {
  return <LineFigure {...props} name="Line keys" mount={mount} range={[1.4, 2.4, 3.8]} tour={tour} />
}
