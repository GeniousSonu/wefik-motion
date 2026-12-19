'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, circ, disposer, facing, fit, flatDot, mk, place, pointer, poly, prism, proj, put, rad, register, rings, seg, solid, spring, stepS, type Mount, type Stop } from '@/lib/wefik/iso'

/* Three meshing gears on a plate. Moving across turns the big one, and it drives the others. */
const THICK = 12
/** Centre, pitch radius, teeth and starting angle. Painted in this order: far ones first. */
const GEARS = [
  { x: 0, y: 0, r: 39, teeth: 16, turn: 0.75, lead: 0 },
  { x: 61, y: 0, r: 22, teeth: 9, turn: -12 / 9, lead: 0 },
  { x: 0, y: 66, r: 27, teeth: 11, turn: -12 / 11, lead: 16 },
]

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.55)
  fit(C, [[-52, -48, -10], [90, 100, -10], [90, -48, 0], [-52, 100, 0], [0, 0, THICK + 6]], 200, 166)
  const P = proj(C), front = facing(C)
  let gearing = value
  const drive = spring(0)

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-50, -46, 90, 100, 18, 2.6)
  put(solid(g), prism(P, front, br, bi, -10, 0))

  const gears = GEARS.map((spec, k) => {
    const grp = mk('g', {}, g)
    const base = mk('path', { class: 'sil' }, grp), walls = mk('path', { class: 'nf lo' }, grp), top = mk('path', { class: 'sil' }, grp)
    mk('path', { d: poly(circ(spec.r * 0.55, 32).map((q) => P(spec.x + q.u, spec.y + q.v, THICK))), class: 'nf lo' }, grp)
    const hub = solid(grp)
    put(hub, prism(P, front, circ(6, 20).map((q) => ({ ...q, u: q.u + spec.x, v: q.v + spec.y })), null, THICK, THICK + 6))
    const mark = flatDot(grp, C, 2.4, k === 0 ? 'dot' : 'dot m')
    return { ...spec, base, walls, top, mark }
  })

  function draw() {
    for (const gear of gears) {
      const turn = rad(drive.x * gear.turn + gear.lead)
      const corners: [number, number][] = []
      for (let t = 0; t < gear.teeth; t++)
        for (const [step, out] of [[0, -4], [0.18, 4], [0.45, 4], [0.63, -4]]) {
          const a = turn + ((t + step) / gear.teeth) * Math.PI * 2
          corners.push([gear.x + Math.cos(a) * (gear.r + out), gear.y + Math.sin(a) * (gear.r + out)])
        }
      gear.base.setAttribute('d', poly(corners.map(([x, y]) => P(x, y, 0))))
      gear.walls.setAttribute('d', corners.map(([x, y]) => seg(P(x, y, 0), P(x, y, THICK))).join(''))
      gear.top.setAttribute('d', poly(corners.map(([x, y]) => P(x, y, THICK))))
      place(gear.mark, P(gear.x + Math.cos(turn) * gear.r * 0.76, gear.y + Math.sin(turn) * gear.r * 0.76, THICK))
    }
    gears[0].top.classList.add('hi')
  }

  const B = register(stage, (dt) => {
    const moving = stepS(drive, dt)
    draw()
    return moving
  })
  bag.add(B.unregister)
  read.textContent = 'rest'

  bag.add(pointer(stage, {
    move: (p) => { drive.t = (p[0] - 200) * gearing; read.textContent = `turn ${Math.round(drive.t)}°`; B.wake() },
    leave: () => { drive.t = 0; read.textContent = 'rest'; B.wake() },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { gearing = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[300, 160], [110, 160], [250, 160], null]

export function LineGears(props: LineFigureProps) {
  return <LineFigure {...props} name="Line gears" mount={mount} range={[0.5, 1.1, 2.4]} tour={tour} />
}
