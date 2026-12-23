'use client'

import { useCallback, useMemo, type RefObject } from 'react'
import { LineFigure } from '@/components/ui/line-figure'
import { clamp, disposer, facing, mk, open, pointer, poly, prism, proj, put, register, ringAt, rings, rrect, solid, spring, stepS, type Mount, type Point, type Stop } from '@/lib/wefik/iso'
import { onCanvas, snug } from './onCanvas'
import { useLatest } from './useLatest'

/* What one install puts in a project, one layer per file. The first is the component itself, on top. */
const W = 112, D = 82, T = 6, CLOSED = 6, OPEN = 24

export type FilesApi = { show: (index: number) => void }

function view(n: number) {
  const C = snug([[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, (n - 1) * (OPEN + T) + T]])
  return { C, P: proj(C) }
}

export function Files({ count, apiRef, onPick, className }: { count: number; apiRef: RefObject<FilesApi | null>; onPick: (index: number) => void; className?: string }) {
  const latest = useLatest(onPick)
  const tour = useMemo<Stop[]>(() => {
    const { P } = view(count)
    const at = (level: number) => P(W / 2, D / 2, level * (OPEN + T) + T)
    return [at(count - 1), at(Math.floor(count / 2)), at(0), null]
  }, [count])

  const mount = useCallback<Mount>(
    (area, value) =>
      onCanvas(({ stage, svg, read }) => {
      const bag = disposer()
      const { C, P } = view(count)
      const front = facing(C)
      const gap = spring(CLOSED)
      const g = mk('g', {}, svg)
      const [ring, inner] = rings(0, 0, W, D, 10, 2.2)
      // Level 0 is the bottom; file 0 is the top level.
      const layers = Array.from({ length: count }, (_, level) => {
        const el = solid(g)
        return { el, art: mk('path', { class: 'nf' }, el.g), file: count - 1 - level }
      })

      const B = register(stage, (dt) => {
        const moving = stepS(gap, dt)
        layers.forEach((layer, level) => {
          const z = level * (gap.x + T)
          put(layer.el, prism(P, front, ring, inner, z, z + T))
          const title = poly(ringAt(P, rrect(12, 14, 40, 26, 4), z + T))
          const lines = Array.from({ length: (layer.file % 3) + 2 }, (_, k) => open([P(12, 40 + k * 11, z + T), P(100 - ((layer.file + k) % 3) * 18, 40 + k * 11, z + T)]))
          layer.art.setAttribute('d', title + lines.join(''))
        })
        return moving
      })
      bag.add(B.unregister)

      function show(file: number) {
        gap.t = file < 0 ? CLOSED : OPEN
        layers.forEach((layer) => {
          const on = layer.file === Math.max(0, file)
          layer.el.sil.classList.toggle('hi', on)
          layer.art.classList.toggle('hi', on)
        })
        read.textContent = file < 0 ? 'rest' : `file ${file + 1}`
        B.wake()
      }
      const choose = (file: number) => { show(file); latest.current(file) }
      show(-1)
      apiRef.current = { show }

      // Picked against where the layers are when open, not where they are now.
      const centres = layers.map((_, level) => P(W / 2, D / 2, level * (OPEN + T) + T)[1])
      const hit = (p: Point) => {
        const level = centres.reduce((best, y, i) => (Math.abs(y - p[1]) < Math.abs(centres[best] - p[1]) ? i : best), 0)
        return clamp(count - 1 - level, 0, count - 1)
      }
      bag.add(pointer(stage, { move: (p) => choose(hit(p)), leave: () => choose(-1) }))
      bag.add(() => { apiRef.current = null; svg.replaceChildren() })
      return { set: () => {}, destroy: bag.dispose }
    })(area, value),
    [count, apiRef, latest],
  )

  return <LineFigure name="File stack" mount={mount} showLabel={false} range={[0, 0, 0]} tour={tour} className={className} />
}
