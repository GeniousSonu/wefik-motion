'use client'

import { useCallback, type RefObject } from 'react'
import { LineFigure } from '@/components/ui/line-figure'
import { disposer, facing, mk, open, poly, prism, proj, put, reducedMotion, register, rings, solid, tdone, tset, tval, tween, type Mount, type Stop } from '@/lib/wefik/iso'
import { onCanvas, snug } from './onCanvas'

/* A belt into a tray, your project. Each copy of the command sends one marked crate down it. */
const LEN = 190, WIDE = 40, TOP = 16, BOX = 22
const tour: Stop[] = []

export type BeltApi = { send: () => void }

export function Belt({ apiRef, className }: { apiRef: RefObject<BeltApi | null>; className?: string }) {
  const mount = useCallback<Mount>(
    (area, value) =>
      onCanvas(({ stage, svg, read }) => {
      const bag = disposer()
      const C = snug([[-12, -8, -16], [LEN + 62, WIDE + 12, -16], [LEN + 62, -8, 0], [-12, WIDE + 12, 0], [0, 0, TOP + BOX], [LEN + 50, 0, BOX]])
      const P = proj(C), front = facing(C)
      let travelled = 14, sent = false
      const way = tween(0)

      const g = mk('g', {}, svg)
      const slab = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r: number) => {
        const [ring, inner] = rings(x0, y0, x1, y1, r, 2)
        put(solid(g), prism(P, front, ring, inner, z0, z1))
      }
      for (const x of [14, LEN - 26]) slab(x, 6, x + 12, WIDE - 6, -16, 4, 3)
      slab(-10, -4, LEN + 4, WIDE + 4, 4, TOP, 12)
      const slats = mk('path', { class: 'nf lo' }, g)
      // The tray at the end of the line.
      slab(LEN + 10, -8, LEN + 60, WIDE + 8, -16, 0, 10)

      const riders = mk('g', {}, g)
      const crates = [0, 1, 2].map(() => solid(riders))
      const parcel = solid(g)
      parcel.sil.classList.add('hi')
      const strap = mk('path', { class: 'nf hi' }, parcel.g)

      function crate(el: ReturnType<typeof solid>, x: number, z: number) {
        const [r, i] = rings(x, 9, x + BOX, 9 + BOX, 4, 2)
        put(el, prism(P, front, r, i, z, z + BOX))
      }

      const B = register(stage, (dt, now) => {
        const moving = !reducedMotion()
        if (moving) travelled += 24 * dt
        const span = LEN - BOX
        const order = crates.map((el, k) => ({ el, x: (travelled + (k * span) / 3) % span })).sort((a, b) => a.x - b.x)
        order.forEach(({ el, x }) => { crate(el, x, TOP); riders.appendChild(el.g) })
        slats.setAttribute('d', Array.from({ length: 10 }, (_, k) => { const x = (travelled + k * 19) % LEN; return open([P(x, 0, TOP), P(x, WIDE, TOP)]) }).join(''))
        const x = tval(way, now) * (LEN + 24)
        const z = x > span ? Math.max(0, TOP - (x - span) * 0.5) : TOP
        parcel.g.style.display = sent ? '' : 'none'
        crate(parcel, x, z)
        strap.setAttribute('d', open([P(x + BOX / 2, 9 + BOX, z), P(x + BOX / 2, 9 + BOX, z + BOX), P(x + BOX / 2, 9, z + BOX)]) + poly([P(x + 4, 13, z + BOX), P(x + 9, 13, z + BOX)]))
        return moving || !tdone(way, now)
      })
      bag.add(B.unregister)
      read.textContent = 'rest'

      apiRef.current = {
        send: () => {
          sent = true
          way.from = way.to = 0
          tset(way, 1, performance.now(), 0)
          read.textContent = 'delivered'
          B.wake()
        },
      }
      bag.add(() => { apiRef.current = null; svg.replaceChildren() })
      return { set: () => {}, destroy: bag.dispose }
    })(area, value),
    [apiRef],
  )

  return <LineFigure name="Install belt" mount={mount} showLabel={false} range={[0, 0, 0]} tour={tour} autoplay={false} className={className} />
}
