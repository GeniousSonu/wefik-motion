'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, circ, clamp, disposer, facing, fit, mk, pointer, prism, proj, put, rad, register, rings, seg, solid, spring, stepS, type Mount, type Stop } from '@/lib/wefik/iso'

/* A balance. A weight slides along the beam under the pointer and the beam answers. */
const ARM = 74, TOP = 86, DROP = 46, REST = -0.35

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(25, 0.5, 1.5)
  fit(C, [[-ARM - 24, -26, -10], [ARM + 24, 26, -10], [ARM + 24, -26, 0], [-ARM - 24, 26, 0], [0, 0, TOP + 34]], 200, 166)
  const P = proj(C), front = facing(C)
  let most = value
  const where = spring(REST)

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-34, -24, 34, 24, 12, 2.4)
  put(solid(g), prism(P, front, br, bi, -10, 0))
  const column = solid(g)
  put(column, prism(P, front, circ(5, 24), circ(3.4, 24), 0, TOP))

  const pan = () => {
    const grp = mk('g', {}, g)
    return { wires: mk('path', { class: 'nf lo' }, grp), dish: solid(grp), load: solid(grp) }
  }
  const pans = [pan(), pan()]
  const beam = mk('path', { class: 'sil' }, g)
  const weight = solid(g)
  weight.sil.classList.add('hi')
  const pivot = mk('ellipse', { rx: 6, ry: 6, class: 'sil' }, g)
  const hubAt = P(0, 6, TOP)
  pivot.setAttribute('cx', String(hubAt[0]))
  pivot.setAttribute('cy', String(hubAt[1]))
  const shift = (r: number, x: number) => circ(r, 32).map((q) => ({ ...q, u: q.u + x }))

  const B = register(stage, (dt) => {
    const moving = stepS(where, dt)
    const tilt = rad(where.x * most)
    const c = Math.cos(tilt), s = Math.sin(tilt)
    const on = (r: number, up: number, y: number) => P(r * c, y, TOP - r * s + up)
    beam.setAttribute('d', 'M' + [on(-ARM, 3, 0), on(ARM, 3, 0), on(ARM, -3, 0), on(-ARM, -3, 0)].map((p) => p.join(' ')).join('L') + 'Z')
    pans.forEach((p, i) => {
      const r = (i ? 1 : -1) * ARM, x = r * c, z = TOP - r * s - DROP
      put(p.dish, prism(P, front, shift(21, x), shift(18, x), z, z + 4))
      put(p.load, prism(P, front, shift(i ? 9 : 11, x), shift(i ? 7 : 9, x), z + 4, z + (i ? 14 : 12)))
      p.wires.setAttribute('d', seg(on(r, 0, 0), P(x - 19, 0, z + 4)) + seg(on(r, 0, 0), P(x + 19, 0, z + 4)))
    })
    const r = where.x * (ARM - 10)
    const [ring, inner] = rings(r * c - 7, -7, r * c + 7, 7, 4, 1.6)
    put(weight, prism(P, front, ring, inner, TOP - r * s + 3, TOP - r * s + 17))
    return moving
  })
  bag.add(B.unregister)
  read.textContent = 'rest'

  bag.add(pointer(stage, {
    move: (p) => {
      where.t = clamp((p[0] - 200) / 100, -1, 1)
      const n = Math.round(Math.abs(where.t) * 10)
      read.textContent = n ? `${where.t < 0 ? 'left' : 'right'} ${n}` : 'level'
      B.wake()
    },
    leave: () => { where.t = REST; read.textContent = 'rest'; B.wake() },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { most = v; B.wake() }, destroy: bag.dispose }
}

const tour: Stop[] = [[110, 160], [290, 160], [200, 160], null]

export function LineBalance(props: LineFigureProps) {
  return <LineFigure {...props} name="Line balance" mount={mount} range={[9, 15, 22]} tour={tour} />
}
