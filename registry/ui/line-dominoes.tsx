'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, disposer, facing, fit, hull, mk, open, pointer, poly, prism, proj, put, rad, register, rings, rrect, solid, tdone, tset, tval, tween, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A row of dominoes. The one under the pointer tips, and the fall runs on down the line. */
const N = 8, W = 32, H = 46, T = 6, G = 19
const REST = [0, 0, 0, 0, 0, 0, 9, 22]

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.55)
  fit(C, [[-8, -12, -10], [W + 8, (N - 1) * G + H + 6, -10], [W + 8, -12, 0], [-8, (N - 1) * G + H + 6, 0], [0, -T, H]], 200, 166)
  const P = proj(C), front = facing(C)
  let stagger = value, act = -1

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-8, -12, W + 8, (N - 1) * G + H + 6, 10, 2.2)
  put(solid(g), prism(P, front, br, bi, -10, 0))
  const shape = rrect(0, 0, W, H, 6, 5)

  const tiles = Array.from({ length: N }, (_, i) => {
    const grp = mk('g', {}, g)
    return { sil: mk('path', { class: 'sil' }, grp), face: mk('path', { class: 'nf lo' }, grp), art: mk('path', { class: 'nf' }, grp), a: tween(REST[i]) }
  })

  /** Domino i tipped `th` degrees towards the viewer, about its front bottom edge. */
  function draw(i: number, th: number) {
    const s = Math.sin(rad(th)), c = Math.cos(rad(th)), y = i * G
    const at = (u: number, v: number, back: number) => P(u, y - back * c + v * s, back * s + v * c)
    const face = shape.map((q) => at(q.u, q.v, 0))
    const t = tiles[i]
    t.sil.setAttribute('d', poly(hull([...face, ...shape.map((q) => at(q.u, q.v, T))])))
    t.face.setAttribute('d', poly(face))
    // A dividing bar and pips, as on a real domino.
    const pip = (u: number, v: number) => poly(rrect(u - 2.6, v - 2.6, u + 2.6, v + 2.6, 2.6, 3).map((q) => at(q.u, q.v, 0)))
    const pips = Array.from({ length: (i % 3) + 1 }, (_, k) => pip(9 + k * 7, 29 + k * 5))
    t.art.setAttribute('d', open([at(5, H / 2, 0), at(W - 5, H / 2, 0)]) + pips.join('') + pip(W / 2, 12))
  }

  const B = register(stage, (_dt, now) => {
    let moving = false
    tiles.forEach((t, i) => { draw(i, tval(t.a, now)); if (!tdone(t.a, now)) moving = true })
    return moving
  })
  bag.add(B.unregister)

  function setActive(a: number) {
    const now = performance.now(), from = a >= 0 ? a : act
    act = a
    tiles.forEach((t, i) => {
      const th = a < 0 ? REST[i] : i < a ? 0 : i === N - 1 ? 74 : 50
      tset(t.a, th, now, Math.abs(i - from) * stagger)
      const on = i === (a < 0 ? N - 1 : a)
      t.sil.classList.toggle('hi', on)
      t.art.classList.toggle('hi', on)
    })
    read.textContent = a < 0 ? 'rest' : `tile ${a + 1}`
    B.wake()
  }
  setActive(-1)

  // Hit areas are the dominoes' standing middles, which never move.
  const middles = Array.from({ length: N }, (_, i) => P(W / 2, i * G, H / 2))
  const hit = (p: Point) => {
    const far = middles.map((m) => Math.hypot(m[0] - p[0], m[1] - p[1]))
    const near = far.indexOf(Math.min(...far))
    return far[near] < 70 ? near : -1
  }
  bag.add(pointer(stage, { move: (p) => { const a = hit(p); if (a !== act) setActive(a) }, leave: () => { if (act >= 0) setActive(-1) } }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { stagger = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[252, 120], [200, 145], [150, 170], null]

export function LineDominoes(props: LineFigureProps) {
  return <LineFigure {...props} name="Line dominoes" mount={mount} range={[20, 60, 110]} tour={tour} />
}
