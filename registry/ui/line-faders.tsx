'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, flatDot, mk, open, place, pointer, poly, prism, proj, put, register, ringAt, rings, rrect, solid, spring, stepS, unproj, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A mixing desk. The fader under the pointer follows it, and its neighbours lean the same way. */
const N = 7, PITCH = 22, LEN = 96, EXT = N * PITCH
const REST = [0.3, 0.45, 0.68, 0.8, 0.6, 0.42, 0.36]

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.42)
  fit(C, [[-8, -26, -14], [EXT + 8, LEN + 14, -14], [EXT + 8, -26, 0], [-8, LEN + 14, 0], [0, 0, 16]], 200, 166)
  const P = proj(C), front = facing(C)
  let width = value, over: Point | null = null

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-8, -26, EXT + 8, LEN + 14, 10, 2.2)
  put(solid(g), prism(P, front, br, bi, -14, 0))
  const y = (v: number) => (1 - v) * LEN

  // Every slot is drawn before any knob, so a knob always covers the slots behind it.
  const slots = mk('g', {}, g)
  const faders = REST.map((v0, k) => {
    const x = (k + 0.5) * PITCH
    mk('path', { d: poly(ringAt(P, rrect(x - 2, -2, x + 2, LEN + 2, 2), 0)), class: 'nf' }, slots)
    mk('path', { d: [0, 0.25, 0.5, 0.75, 1].map((t) => open([P(x + 5, y(t), 0), P(x + 8, y(t), 0)])).join(''), class: 'nf lo' }, slots)
    mk('path', { d: poly(ringAt(P, rrect(x - 6, -20, x + 6, -10, 3), 0)), class: 'nf lo' }, slots)
    const lamp = flatDot(slots, C, 2.2, 'dot off')
    place(lamp, P(x, -15, 0))
    const el = solid(g)
    return { x, v0, sp: spring(v0), el, grip: mk('path', { class: 'nf' }, el.g), lamp }
  })

  const B = register(stage, (dt) => {
    let moving = false
    for (const f of faders) {
      if (stepS(f.sp, dt)) moving = true
      const at = y(clamp(f.sp.x, 0, 1))
      const [r, i] = rings(f.x - 7.5, at - 6, f.x + 7.5, at + 6, 4, 1.6)
      put(f.el, prism(P, front, r, i, 2, 12))
      f.grip.setAttribute('d', open([P(f.x - 5, at, 12), P(f.x + 5, at, 12)]))
    }
    return moving
  })
  bag.add(B.unregister)

  function retarget() {
    const ch = over ? clamp(Math.floor(over[0] / PITCH), 0, N - 1) : 3
    const to = over ? clamp(1 - over[1] / LEN, 0, 1) : 0
    faders.forEach((f, k) => {
      const pull = over ? Math.max(0, 1 - Math.abs(k - ch) / width) : 0
      f.sp.t = f.v0 + (to - f.v0) * pull
      for (const el of [f.el.sil, f.grip]) el.classList.toggle('hi', k === ch)
      f.lamp.setAttribute('class', k === ch ? 'dot' : f.sp.t > 0.5 ? 'dot m' : 'dot off')
    })
    read.textContent = over ? `ch ${ch + 1}` : 'rest'
    B.wake()
  }
  retarget()
  bag.add(pointer(stage, { move: (p) => { over = unproj(C, p[0], p[1], 6); retarget() }, leave: () => { over = null; retarget() } }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { width = v; if (over) retarget() }, destroy: bag.dispose }
}

const tour: Stop[] = [[140, 170], [215, 120], [265, 190], null]

export function LineFaders(props: LineFigureProps) {
  return <LineFigure {...props} name="Line faders" mount={mount} range={[1.2, 2.4, 4.5]} tour={tour} />
}
