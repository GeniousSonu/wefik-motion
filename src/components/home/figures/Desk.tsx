'use client'

import { useCallback, useEffect, useRef } from 'react'
import { LineFigure } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, mk, open, pointer, poly, prism, proj, put, register, ringAt, rings, rrect, solid, spring, stepS, unproj, type Mount, type Stop } from '@/lib/wefik/iso'
import { useLatest } from './useLatest'

/* A small desk with one fader per setting. A fader follows the pointer and the component follows the fader. */
const N = 3, PITCH = 46, LEN = 96, EXT = N * PITCH

function view() {
  const C = Cam(45, 0.5, 1.5)
  fit(C, [[-8, -26, -14], [EXT + 8, LEN + 14, -14], [EXT + 8, -26, 0], [-8, LEN + 14, 0], [0, 0, 16]], 200, 166)
  return { C, P: proj(C) }
}
const at = (ch: number, level: number) => view().P((ch + 0.5) * PITCH, (1 - level) * LEN, 6)
const tour: Stop[] = [at(0, 0.6), at(1, 0.75), at(2, 0.3), null]

export function Desk({ levels, onLevel, className }: { levels: number[]; onLevel: (channel: number, level: number) => void; className?: string }) {
  const change = useLatest(onLevel)
  // Where the faders stand, for a drawing that mounts again.
  const shown = useRef(levels)
  const apiRef = useRef<((levels: number[]) => void) | null>(null)

  const mount = useCallback<Mount>(
    ({ stage, svg, read }) => {
      const bag = disposer()
      const { C, P } = view()
      const front = facing(C)
      const g = mk('g', {}, svg)
      const [br, bi] = rings(-8, -26, EXT + 8, LEN + 14, 10, 2.2)
      put(solid(g), prism(P, front, br, bi, -14, 0))
      const y = (v: number) => (1 - v) * LEN

      // Every slot is drawn before any knob, so a knob always covers the slots behind it.
      const slots = mk('g', {}, g)
      const faders = shown.current.map((v0, k) => {
        const x = (k + 0.5) * PITCH
        mk('path', { d: poly(ringAt(P, rrect(x - 2, -2, x + 2, LEN + 2, 2), 0)), class: 'nf' }, slots)
        mk('path', { d: [0, 0.25, 0.5, 0.75, 1].map((t) => open([P(x + 7, y(t), 0), P(x + 12, y(t), 0)])).join(''), class: 'nf lo' }, slots)
        const el = solid(g)
        return { x, sp: spring(v0), el, grip: mk('path', { class: 'nf' }, el.g) }
      })

      const B = register(stage, (dt) => {
        let moving = false
        for (const f of faders) {
          if (stepS(f.sp, dt)) moving = true
          const v = y(clamp(f.sp.x, 0, 1))
          const [r, i] = rings(f.x - 10, v - 7, f.x + 10, v + 7, 4, 1.6)
          put(f.el, prism(P, front, r, i, 2, 14))
          f.grip.setAttribute('d', open([P(f.x - 6, v, 14), P(f.x + 6, v, 14)]))
        }
        return moving
      })
      bag.add(B.unregister)

      const light = (ch: number) => faders.forEach((f, k) => { for (const el of [f.el.sil, f.grip]) el.classList.toggle('hi', k === ch) })
      light(0)
      read.textContent = 'rest'
      apiRef.current = (next) => {
        faders.forEach((f, k) => { f.sp.t = next[k] })
        B.wake()
      }
      bag.add(pointer(stage, {
        move: (p) => {
          const [ux, uy] = unproj(C, p[0], p[1], 6)
          const ch = clamp(Math.floor(ux / PITCH), 0, N - 1)
          light(ch)
          read.textContent = `fader ${ch + 1}`
          change.current(ch, clamp(1 - uy / LEN, 0, 1))
        },
        leave: () => { read.textContent = 'rest' },
      }))
      bag.add(() => { apiRef.current = null; svg.replaceChildren() })
      return { set: () => {}, destroy: bag.dispose }
    },
    [change],
  )

  useEffect(() => {
    shown.current = levels
    apiRef.current?.(levels)
  }, [levels])

  // It never plays itself: the settings only change when the visitor changes them.
  return <LineFigure showLabel={false} name="Settings desk" mount={mount} range={[0, 0, 0]} tour={tour} autoplay={false} className={className} />
}
