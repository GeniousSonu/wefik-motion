'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, disposer, facing, fit, mk, pointer, poly, prism, proj, put, rad, register, rings, seg, solid, spring, stepS, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A venetian blind. The slats near the pointer open flat, less so the farther they are. */
const N = 11, W = 104, PITCH = 12, WIDE = 13, HIGH = N * PITCH

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(30, 0.5, 1.45)
  fit(C, [[-8, -12, -12], [W + 8, 12, -12], [W + 8, -12, HIGH + 14], [-8, 12, HIGH + 14]], 200, 166)
  const P = proj(C), front = facing(C)
  let reach = value, pick = -1

  const g = mk('g', {}, svg)
  const bar = (z0: number, z1: number) => {
    const [r, inner] = rings(-6, -9, W + 6, 9, 5, 1.8)
    put(solid(g), prism(P, front, r, inner, z0, z1))
  }
  bar(-12, -4)
  // At rest the blind is half drawn: tighter below, more open towards the top.
  const rest = (i: number) => 72 - 46 * (i / (N - 1)) ** 2
  const slats = Array.from({ length: N }, (_, i) => ({ z: (i + 0.5) * PITCH, sp: spring(rest(i)), el: mk('path', { class: 'sil' }, g) }))
  bar(HIGH + 2, HIGH + 14)
  for (const x of [16, W - 16]) mk('path', { d: seg(P(x, WIDE / 2, -4), P(x, WIDE / 2, HIGH + 2)), class: 'nf lo' }, g)

  const B = register(stage, (dt) => {
    let moving = false
    for (const s of slats) {
      if (stepS(s.sp, dt)) moving = true
      const dy = (WIDE / 2) * Math.cos(rad(s.sp.x)), dz = (WIDE / 2) * Math.sin(rad(s.sp.x))
      s.el.setAttribute('d', poly([P(0, dy, s.z - dz), P(W, dy, s.z - dz), P(W, -dy, s.z + dz), P(0, -dy, s.z + dz)]))
    }
    return moving
  })
  bag.add(B.unregister)

  function retarget() {
    slats.forEach((s, i) => {
      s.sp.t = pick < 0 ? rest(i) : 78 - 72 * Math.max(0, 1 - Math.abs(i - pick) / reach)
      s.el.classList.toggle('hi', i === (pick < 0 ? 8 : pick))
    })
    read.textContent = pick < 0 ? 'rest' : `slat ${N - pick}`
    B.wake()
  }
  retarget()

  const mids = slats.map((s) => P(W / 2, 0, s.z)[1])
  const hit = (p: Point) => mids.reduce((best, y, i) => (Math.abs(y - p[1]) < Math.abs(mids[best] - p[1]) ? i : best), 0)
  bag.add(pointer(stage, { move: (p) => { pick = hit(p); retarget() }, leave: () => { pick = -1; retarget() } }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { reach = v; if (pick >= 0) retarget() }, destroy: bag.dispose }
}

const tour: Stop[] = [[200, 230], [200, 165], [200, 100], null]

export function LineBlinds(props: LineFigureProps) {
  return <LineFigure {...props} name="Line blinds" mount={mount} range={[2.2, 4, 7]} tour={tour} />
}
