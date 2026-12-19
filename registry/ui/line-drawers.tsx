'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, disposer, facing, fit, mk, open, pointer, poly, prism, proj, put, register, rings, rrect, solid, spring, stepS, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A chest of drawers. The drawer under the pointer slides out and shows its folders. */
const N = 4, W = 86, D = 56, DH = 26, AJAR = 2, REST = 16

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.45)
  const top = N * DH + 8
  fit(C, [[-6, -6, 0], [W + 6, D + 50, 0], [W + 6, -6, 0], [-6, D, top + 6], [0, 0, top + 6], [W, D + 50, 0]], 200, 166)
  const P = proj(C), front = facing(C)
  let reach = value, act = -1

  const g = mk('g', {}, svg)
  const [cr, ci] = rings(-4, -4, W + 4, D, 8, 2.2)
  put(solid(g), prism(P, front, cr, ci, 0, top))

  const drawers = Array.from({ length: N }, (_, i) => {
    const el = solid(g)
    return { el, files: mk('path', { class: 'nf' }, el.g), face: mk('path', { class: 'sil' }, el.g), pull: mk('path', { class: 'nf' }, el.g), sp: spring(i === 2 ? REST : AJAR) }
  })

  function draw(i: number) {
    const d = drawers[i], out = Math.max(AJAR, d.sp.x), z = 5 + i * DH, y = D + out
    const [r, inner] = rings(4, D, W - 4, y, 3, 1.6)
    put(d.el, prism(P, front, r, inner, z, z + DH - 6))
    // The folders stand inside, so only as many show as the drawer has come out.
    const folders = [8, 20, 32].filter((back) => back < out - 4).reverse()
    d.files.setAttribute('d', folders.map((back) => poly([P(10, y - back, z + 6), P(10, y - back, z + DH - 2), P(34, y - back, z + DH - 2), P(38, y - back, z + DH - 6), P(W - 10, y - back, z + DH - 6), P(W - 10, y - back, z + 6)])).join(''))
    const onFront = (ring: ReturnType<typeof rrect>) => ring.map((q) => P(q.u, y + 3, q.v))
    d.face.setAttribute('d', poly(onFront(rrect(1, z - 2, W - 1, z + DH - 4, 4))))
    d.pull.setAttribute('d', poly(onFront(rrect(W / 2 - 13, z + 7, W / 2 + 13, z + 13, 3))) + open([P(W / 2 - 8, y + 3, z + 10), P(W / 2 + 8, y + 3, z + 10)]))
  }

  const B = register(stage, (dt) => {
    let moving = false
    drawers.forEach((d, i) => { if (stepS(d.sp, dt)) moving = true; draw(i) })
    return moving
  })
  bag.add(B.unregister)

  function setActive(a: number) {
    act = a
    drawers.forEach((d, i) => {
      d.sp.t = a < 0 ? (i === 2 ? REST : AJAR) : i === a ? reach : AJAR
      const on = i === (a < 0 ? 2 : a)
      for (const el of [d.face, d.pull, d.el.sil]) el.classList.toggle('hi', on)
    })
    read.textContent = a < 0 ? 'rest' : `drawer ${N - a}`
    B.wake()
  }
  setActive(-1)

  // Each drawer is picked by where its closed front sits, which never moves.
  const fronts = Array.from({ length: N }, (_, i) => P(W / 2, D + 3, 5 + i * DH + 9))
  const hit = (p: Point) => {
    const far = fronts.map((f) => Math.abs(f[1] - p[1]) + Math.abs(f[0] - p[0]) * 0.12)
    const near = far.indexOf(Math.min(...far))
    return far[near] < 45 ? near : -1
  }
  bag.add(pointer(stage, { move: (p) => { const a = hit(p); if (a !== act) setActive(a) }, leave: () => { if (act >= 0) setActive(-1) } }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { reach = v; if (act >= 0) setActive(act) }, destroy: bag.dispose }
}

const tour: Stop[] = [[170, 200], [170, 160], [170, 120], null]

export function LineDrawers(props: LineFigureProps) {
  return <LineFigure {...props} name="Line drawers" mount={mount} range={[26, 40, 50]} tour={tour} />
}
