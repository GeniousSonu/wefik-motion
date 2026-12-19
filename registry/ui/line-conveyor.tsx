'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, circ, clamp, disposer, facing, fit, flatDot, mk, open, place, pointer, poly, prism, proj, put, reducedMotion, register, rings, solid, spring, stepS, unproj, type Mount, type Stop } from '@/lib/wefik/iso'

/* Crates ride a belt that never stops. Pointing at it slows time so they can be looked at. */
const LEN = 180, WIDE = 40, TOP = 16, BOX = 22, N = 4, SPAN = LEN - BOX

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.42)
  fit(C, [[-12, -8, -16], [LEN + 12, WIDE + 8, -16], [LEN + 12, -8, 0], [-12, WIDE + 8, 0], [0, 0, TOP + BOX + 8]], 200, 166)
  const P = proj(C), front = facing(C)
  let fast = value, bay = -1, travelled = 14
  const rate = spring(value)

  const g = mk('g', {}, svg)
  for (const x of [14, LEN - 26]) {
    const [r, i] = rings(x, 6, x + 12, WIDE - 6, 3, 1.2)
    put(solid(g), prism(P, front, r, i, -16, 4))
  }
  const [br, bi] = rings(-10, -4, LEN + 10, WIDE + 4, 14, 2.2)
  put(solid(g), prism(P, front, br, bi, 4, TOP))
  const slats = mk('path', { class: 'nf lo' }, g)
  // Roller ends on the near side of the frame.
  for (const x of [2, LEN - 2]) mk('path', { d: poly(circ(4, 20).map((q) => P(x + q.u, WIDE + 4, 10 + q.v))), class: 'nf' }, g)

  const riders = mk('g', {}, g)
  const crates = Array.from({ length: N }, (_, k) => {
    const el = solid(riders)
    const strap = mk('path', { class: 'nf' }, el.g)
    const dots = Array.from({ length: k + 1 }, () => flatDot(el.g, C, 1.4, 'dot m'))
    return { el, strap, dots, x: 0 }
  })

  function draw() {
    crates.forEach((c, k) => {
      c.x = (travelled + (k * SPAN) / N) % SPAN
      const [r, i] = rings(c.x, 9, c.x + BOX, 9 + BOX, 4, 2)
      put(c.el, prism(P, front, r, i, TOP, TOP + BOX))
      const mid = c.x + BOX / 2
      c.strap.setAttribute('d', open([P(mid, 9 + BOX, TOP), P(mid, 9 + BOX, TOP + BOX), P(mid, 9, TOP + BOX)]))
      c.dots.forEach((dot, d) => place(dot, P(c.x + 5 + d * 4, 14, TOP + BOX)))
    })
    // Nearer crates have the larger x: paint them last.
    const order = [...crates].sort((a, b) => a.x - b.x)
    if (order.some((c, k) => riders.children[k] !== c.el.g)) order.forEach((c) => riders.appendChild(c.el.g))
    const off = (c: (typeof crates)[number]) => Math.abs(c.x + BOX / 2 - (bay + 0.5) * 60)
    const lit = bay < 0 ? order[order.length - 1] : order.reduce((a, b) => (off(b) < off(a) ? b : a))
    crates.forEach((c) => { c.el.sil.classList.toggle('hi', c === lit); c.strap.classList.toggle('hi', c === lit) })
    slats.setAttribute('d', Array.from({ length: 10 }, (_, k) => { const x = (travelled + k * 18) % LEN; return open([P(x, 0, TOP), P(x, WIDE, TOP)]) }).join(''))
  }

  const B = register(stage, (dt) => {
    if (reducedMotion()) { draw(); return false }
    stepS(rate, dt)
    travelled += Math.max(0, rate.x) * dt
    draw()
    return true
  })
  bag.add(B.unregister)
  read.textContent = 'rest'

  bag.add(pointer(stage, {
    move: (p) => {
      bay = clamp(Math.floor(unproj(C, p[0], p[1], TOP)[0] / 60), 0, 2)
      rate.t = 5
      read.textContent = `bay ${bay + 1}`
      B.wake()
    },
    leave: () => { bay = -1; rate.t = fast; read.textContent = 'rest'; B.wake() },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { fast = v; if (bay < 0) rate.t = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[140, 110], [200, 140], [260, 170], null]

export function LineConveyor(props: LineFigureProps) {
  return <LineFigure {...props} name="Line conveyor" mount={mount} range={[14, 28, 56]} tour={tour} />
}
