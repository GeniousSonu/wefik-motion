'use client'

import { useCallback, useMemo } from 'react'
import { LineFigure } from '@/components/ui/line-figure'
import { disposer, facing, hull, mk, open, pointer, poly, prism, proj, put, rad, register, rings, rrect, solid, tdone, tset, tval, tween, type Mount, type Point, type Stop } from '@/lib/wefik/iso'
import { onCanvas, snug } from './onCanvas'
import { useLatest } from './useLatest'

/* One tile per category, filed in a tray. The pointer pulls one up and its neighbours lean away. */
const W = 82, H = 54, T = 4, G = 17, LIFT = 26, LEAN = -10

function view(n: number) {
  const depth = (n - 1) * G
  // The tray, then every tile where it reaches furthest: pulled up, and leaning either way at the ends.
  const C = snug([[-10, -30, -10], [W + 10, depth + 26, -10], [W + 10, -30, 0], [-10, depth + 26, 0], [0, -20, H], [0, 0, H + LIFT], [0, depth, H + LIFT], [W, depth + 14, H + LIFT], [W, depth, H + LIFT]])
  const P = proj(C)
  // Picked against where the tiles rest, so a tile moving away cannot change the choice.
  return { C, P, crest: Array.from({ length: n }, (_, i) => P(W / 2, i * G, H * 0.8)) }
}

export function Rack({ items, onPick, autoplay, className }: { items: { label: string; count: number }[]; onPick: (index: number) => void; autoplay?: boolean; className?: string }) {
  const latest = useLatest({ items, onPick })
  const n = items.length
  const tour = useMemo<Stop[]>(() => {
    const { crest } = view(n)
    return [crest[n - 2], crest[Math.floor(n / 2)], crest[1], null]
  }, [n])

  const mount = useCallback<Mount>(
    (area, value) =>
      onCanvas(({ stage, svg, read }) => {
      const bag = disposer()
      const { C, P, crest } = view(n)
      const front = facing(C)
      let act = -1

      const g = mk('g', {}, svg)
      const [br, bi] = rings(-10, -30, W + 10, (n - 1) * G + 26, 12, 2.4)
      put(solid(g), prism(P, front, br, bi, -10, 0))
      const shape = rrect(0, 0, W, H, 7, 5)
      const tiles = Array.from({ length: n }, (_, i) => {
        const grp = mk('g', {}, g)
        return { sil: mk('path', { class: 'sil' }, grp), face: mk('path', { class: 'nf lo' }, grp), art: mk('path', { class: 'nf' }, grp), lean: tween(LEAN), lift: tween(0), i }
      })

      function draw(i: number, th: number, up: number) {
        const s = Math.sin(rad(th)), c = Math.cos(rad(th)), y = i * G
        const at = (u: number, v: number, back: number) => P(u, y - back * c + v * s, back * s + v * c + up)
        const face = shape.map((q) => at(q.u, q.v, 0))
        const t = tiles[i]
        t.sil.setAttribute('d', poly(hull([...face, ...shape.map((q) => at(q.u, q.v, T))])))
        t.face.setAttribute('d', poly(face))
        // A heading and as many rows as the tile's place in the file, so no two look the same.
        const rows = Array.from({ length: (i % 3) + 1 }, (_, k) => open([at(12, H - 24 - k * 9, 0), at(W - 14 - ((i + k) % 3) * 12, H - 24 - k * 9, 0)]))
        t.art.setAttribute('d', poly(rrect(12, H - 16, 36, H - 9, 3.5, 3).map((q) => at(q.u, q.v, 0))) + rows.join(''))
      }

      const B = register(stage, (_dt, now) => {
        let moving = false
        for (const t of tiles) {
          draw(t.i, tval(t.lean, now), tval(t.lift, now))
          if (!tdone(t.lean, now) || !tdone(t.lift, now)) moving = true
        }
        return moving
      })
      bag.add(B.unregister)

      function choose(a: number) {
        const now = performance.now(), from = a >= 0 ? a : act
        act = a
        for (const t of tiles) {
          const delay = Math.abs(t.i - from) * 28
          tset(t.lean, a < 0 ? LEAN : t.i < a ? -22 : t.i > a ? 14 : 0, now, delay)
          tset(t.lift, t.i === a ? LIFT : 0, now, delay)
          const on = t.i === (a < 0 ? n - 3 : a)
          t.sil.classList.toggle('hi', on)
          t.art.classList.toggle('hi', on)
        }
        const item = latest.current.items[a]
        read.textContent = item ? `${item.label}, ${item.count}` : 'rest'
        latest.current.onPick(a)
        B.wake()
      }
      choose(-1)

      const hit = (p: Point) => {
        const far = crest.map((m) => Math.hypot(m[0] - p[0], m[1] - p[1]))
        const near = far.indexOf(Math.min(...far))
        return far[near] < 80 ? near : -1
      }
      bag.add(pointer(stage, { move: (p) => { const a = hit(p); if (a !== act) choose(a) }, leave: () => { if (act >= 0) choose(-1) } }))
      bag.add(() => svg.replaceChildren())
      return { set: () => {}, destroy: bag.dispose }
    })(area, value),
    [n, latest],
  )

  return <LineFigure name="Category rack" mount={mount} showLabel={false} range={[0, 0, 0]} tour={tour} autoplay={autoplay} className={className} />
}
