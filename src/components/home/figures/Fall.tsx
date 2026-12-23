'use client'

import { useCallback, type RefObject } from 'react'
import { LineFigure } from '@/components/ui/line-figure'
import { disposer, facing, hull, mk, open, pointer, poly, prism, proj, put, rad, register, rings, rrect, solid, tdone, tset, tval, tween, type Mount, type Point, type Stop } from '@/lib/wefik/iso'
import { onCanvas, snug } from './onCanvas'

/* A row of dominoes that runs down when the way in is pointed at. */
const N = 8, W = 32, H = 46, T = 6, G = 19
const REST = [0, 0, 0, 0, 0, 0, 9, 22]

export type FallApi = { fall: (on: boolean) => void }

function view() {
  const C = snug([[-8, -12, -10], [W + 8, (N - 1) * G + H + 6, -10], [W + 8, -12, 0], [-8, (N - 1) * G + H + 6, 0], [0, -T, H], [0, (N - 1) * G, H + 4], [W, (N - 1) * G + H, H / 2]])
  const P = proj(C)
  return { C, P, middles: Array.from({ length: N }, (_, i) => P(W / 2, i * G, H / 2)) }
}
const stops = view().middles
const tour: Stop[] = [stops[5], stops[2], stops[0], null]

export function Fall({ apiRef, autoplay, className }: { apiRef: RefObject<FallApi | null>; autoplay?: boolean; className?: string }) {
  const mount = useCallback<Mount>(
    (area, value) =>
      onCanvas(({ stage, svg, read }) => {
      const bag = disposer()
      const { C, P, middles } = view()
      const front = facing(C)
      let act = -1
      const g = mk('g', {}, svg)
      const [br, bi] = rings(-8, -12, W + 8, (N - 1) * G + H + 6, 10, 2.2)
      put(solid(g), prism(P, front, br, bi, -10, 0))
      const shape = rrect(0, 0, W, H, 6, 5)
      const tiles = Array.from({ length: N }, (_, i) => {
        const grp = mk('g', {}, g)
        return { sil: mk('path', { class: 'sil' }, grp), face: mk('path', { class: 'nf lo' }, grp), art: mk('path', { class: 'nf' }, grp), a: tween(REST[i]) }
      })

      function draw(i: number, th: number) {
        const s = Math.sin(rad(th)), c = Math.cos(rad(th)), y = i * G
        const at = (u: number, v: number, back: number) => P(u, y - back * c + v * s, back * s + v * c)
        const face = shape.map((q) => at(q.u, q.v, 0))
        const t = tiles[i]
        t.sil.setAttribute('d', poly(hull([...face, ...shape.map((q) => at(q.u, q.v, T))])))
        t.face.setAttribute('d', poly(face))
        const pip = (u: number, v: number) => poly(rrect(u - 2.6, v - 2.6, u + 2.6, v + 2.6, 2.6, 3).map((q) => at(q.u, q.v, 0)))
        t.art.setAttribute('d', open([at(5, H / 2, 0), at(W - 5, H / 2, 0)]) + Array.from({ length: (i % 3) + 1 }, (_, k) => pip(9 + k * 7, 29 + k * 5)).join('') + pip(W / 2, 12))
      }

      const B = register(stage, (_dt, now) => {
        let moving = false
        tiles.forEach((t, i) => { draw(i, tval(t.a, now)); if (!tdone(t.a, now)) moving = true })
        return moving
      })
      bag.add(B.unregister)

      function choose(a: number) {
        const now = performance.now(), from = a >= 0 ? a : act
        act = a
        tiles.forEach((t, i) => {
          tset(t.a, a < 0 ? REST[i] : i < a ? 0 : i === N - 1 ? 74 : 50, now, Math.abs(i - from) * 60)
          const on = i === (a < 0 ? N - 1 : a)
          t.sil.classList.toggle('hi', on)
          t.art.classList.toggle('hi', on)
        })
        read.textContent = a < 0 ? 'rest' : `tile ${a + 1}`
        B.wake()
      }
      choose(-1)
      apiRef.current = { fall: (on) => choose(on ? 0 : -1) }

      const hit = (p: Point) => {
        const far = middles.map((m) => Math.hypot(m[0] - p[0], m[1] - p[1]))
        const near = far.indexOf(Math.min(...far))
        return far[near] < 70 ? near : -1
      }
      bag.add(pointer(stage, { move: (p) => { const a = hit(p); if (a !== act) choose(a) }, leave: () => { if (act >= 0) choose(-1) } }))
      bag.add(() => { apiRef.current = null; svg.replaceChildren() })
      return { set: () => {}, destroy: bag.dispose }
    })(area, value),
    [apiRef],
  )

  return <LineFigure name="Falling dominoes" mount={mount} showLabel={false} range={[0, 0, 0]} tour={tour} autoplay={autoplay} className={className} />
}
