'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, disposer, facing, fit, flatDot, mk, open, place, pointer, poly, prism, proj, put, register, rings, seg, solid, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A lift beside four landings. The car travels to the floor under the pointer. */
const N = 4, RISE = 40, W = 62, D = 46, HOME = 1

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.45)
  const top = N * RISE
  fit(C, [[0, 0, -8], [W + 46, D, -8], [W + 46, 0, 0], [0, D, 0], [0, 0, top + 14], [W + 46, 0, top + 14]], 200, 166)
  const P = proj(C), front = facing(C)
  let speed = value, floor = -1, z = HOME * RISE

  const g = mk('g', {}, svg)
  // Posts holding the landings, drawn first so each landing covers them.
  mk('path', { d: [[4, 4], [4, D - 4], [W - 4, 4]].map(([x, y]) => seg(P(x, y, -8), P(x, y, top - RISE))).join(''), class: 'nf' }, g)
  for (let i = 0; i <= N - 1; i++) {
    const at = i * RISE
    const [r, inner] = rings(0, 0, W, D, 6, 2)
    put(solid(g), prism(P, front, r, inner, at - 6, at))
    // A door at the back of each landing, and one dot per floor beside it.
    mk('path', { d: open([P(18, 4, at), P(18, 4, at + 24), P(40, 4, at + 24), P(40, 4, at)]) + seg(P(29, 4, at), P(29, 4, at + 24)), class: 'nf lo' }, g)
    for (let k = 0; k <= i; k++) place(flatDot(g, C, 1.3, 'dot m'), P(8 + k * 5, D - 7, at))
  }
  // Rails behind the car.
  mk('path', { d: seg(P(W + 14, 6, -8), P(W + 14, 6, top + 14)) + seg(P(W + 40, 6, -8), P(W + 40, 6, top + 14)), class: 'nf lo' }, g)
  const cable = mk('path', { class: 'nf' }, g)
  const car = solid(g)
  car.sil.classList.add('hi')
  const door = mk('path', { class: 'nf hi' }, car.g)

  const B = register(stage, (dt) => {
    const want = (floor < 0 ? HOME : floor) * RISE
    // The car eases in: faster the farther it has to go.
    z += (want - z) * Math.min(1, dt * speed)
    const moving = Math.abs(want - z) > 0.2
    if (!moving || dt === 0) z = want
    const [r, inner] = rings(W + 12, 6, W + 42, D - 6, 5, 2)
    put(car, prism(P, front, r, inner, z, z + 30))
    const y = D - 6
    door.setAttribute('d', poly([P(W + 17, y, z + 3), P(W + 17, y, z + 24), P(W + 37, y, z + 24), P(W + 37, y, z + 3)]) + seg(P(W + 27, y, z + 3), P(W + 27, y, z + 24)))
    cable.setAttribute('d', seg(P(W + 27, D / 2, z + 30), P(W + 27, D / 2, top + 14)))
    return moving
  })
  bag.add(B.unregister)
  read.textContent = 'rest'

  // Floors are picked by where their landings sit, which never moves.
  const mids = Array.from({ length: N }, (_, i) => P(W / 2, D / 2, i * RISE + 14)[1])
  const hit = (p: Point) => mids.reduce((best, y, i) => (Math.abs(y - p[1]) < Math.abs(mids[best] - p[1]) ? i : best), 0)
  bag.add(pointer(stage, {
    move: (p) => { floor = hit(p); read.textContent = `floor ${floor + 1}`; B.wake() },
    leave: () => { floor = -1; read.textContent = 'rest'; B.wake() },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { speed = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[170, 230], [170, 110], [170, 150], null]

export function LineLift(props: LineFigureProps) {
  return <LineFigure {...props} name="Line lift" mount={mount} range={[2, 4, 9]} tour={tour} />
}
