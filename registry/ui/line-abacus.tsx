'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, mk, pointer, prism, proj, put, register, rings, seg, solid, tdone, tset, tval, tween, unproj, type Mount, type Stop } from '@/lib/wefik/iso'

/* An abacus lying flat. The pointer picks a row and counts that many beads across. */
const ROWS = 5, N = 5, L = 156, PITCH = 22, BW = 13, Z = 13
const REST = [1, 3, 4, 2, 0]
const spot = (k: number, count: number) => (k < count ? 6 + k * 15 : L - 6 - BW - (N - 1 - k) * 15)

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.45)
  fit(C, [[-14, -6, -10], [L + 14, ROWS * PITCH + 6, -10], [L + 14, -6, 0], [-14, ROWS * PITCH + 6, 0], [0, 0, 26]], 200, 166)
  const P = proj(C), front = facing(C)
  let stagger = value

  const g = mk('g', {}, svg)
  const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r: number) => {
    const el = solid(g)
    const [ring, inner] = rings(x0, y0, x1, y1, r, 1.6)
    put(el, prism(P, front, ring, inner, z0, z1))
    return el
  }
  box(-14, -6, L + 14, ROWS * PITCH + 6, -10, 0, 10)
  box(-10, 0, -2, ROWS * PITCH, 0, 22, 3)
  const rows = Array.from({ length: ROWS }, (_, j) => {
    const y = (j + 0.5) * PITCH
    const rod = mk('path', { d: seg(P(-2, y, Z), P(L + 2, y, Z)), class: 'nf lo' }, g)
    const beads = Array.from({ length: N }, (_, k) => ({ el: solid(g), x: tween(spot(k, REST[j])) }))
    return { y, rod, beads, count: REST[j] }
  })
  box(L + 2, 0, L + 10, ROWS * PITCH, 0, 22, 3)

  const B = register(stage, (_dt, now) => {
    let moving = false
    for (const row of rows)
      for (const bead of row.beads) {
        const x = tval(bead.x, now)
        const [ring, inner] = rings(x, row.y - 8, x + BW, row.y + 8, 5, 2)
        put(bead.el, prism(P, front, ring, inner, Z - 7, Z + 7))
        if (!tdone(bead.x, now)) moving = true
      }
    return moving
  })
  bag.add(B.unregister)

  function count(j: number, n: number) {
    const now = performance.now()
    rows.forEach((row, r) => {
      const want = r === j ? n : REST[r]
      row.beads.forEach((bead, k) => tset(bead.x, spot(k, want), now, Math.abs(k - (row.count - 1)) * stagger))
      row.count = want
      const on = r === (j < 0 ? 2 : j)
      row.rod.classList.toggle('hi', on)
      row.beads.forEach((bead) => bead.el.sil.classList.toggle('hi', on))
    })
    read.textContent = j < 0 ? 'rest' : `row ${j + 1} · ${n}`
    B.wake()
  }
  count(-1, 0)

  bag.add(pointer(stage, {
    move: (p) => {
      const [x, y] = unproj(C, p[0], p[1], Z)
      count(clamp(Math.floor(y / PITCH), 0, ROWS - 1), clamp(Math.round((x / L) * N), 0, N))
    },
    leave: () => count(-1, 0),
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { stagger = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[215, 115], [200, 165], [190, 200], null]

export function LineAbacus(props: LineFigureProps) {
  return <LineFigure {...props} name="Line abacus" mount={mount} range={[15, 40, 80]} tour={tour} />
}
