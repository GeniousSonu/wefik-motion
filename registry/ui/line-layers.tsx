'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, mk, open, pointer, poly, prism, proj, put, register, ringAt, rings, rrect, solid, spring, stepS, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A screen taken apart into four layers. x opens the stack, y picks a layer. */
const W = 112, D = 82, T = 6, REST_GAP = 8

/** What each layer carries, from the bottom up: a grid, two panels, a list, a header and a dot. */
const MARKS = [
  { boxes: [], lines: [[12, 20, 100], [12, 41, 100], [12, 62, 100]] },
  { boxes: [[12, 14, 52, 68, 5], [60, 14, 100, 68, 5]], lines: [] },
  { boxes: [[12, 14, 26, 28, 4], [12, 36, 26, 50, 4]], lines: [[34, 21, 98], [34, 43, 82]] },
  { boxes: [[52, 52, 100, 68, 8], [12, 14, 26, 28, 7]], lines: [[34, 21, 86]] },
]

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.6)
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, 3 * 40 + T]], 200, 166)
  const P = proj(C), front = facing(C)
  let spread = value, pick = -1
  const gap = spring(REST_GAP)
  const g = mk('g', {}, svg)
  const [ring, inner] = rings(0, 0, W, D, 10, 2.2)

  const layers = MARKS.map((marks) => {
    const el = solid(g)
    return { el, art: mk('path', { class: 'nf' }, el.g), marks }
  })

  const B = register(stage, (dt) => {
    const moving = stepS(gap, dt)
    layers.forEach((layer, i) => {
      const z = i * (gap.x + T)
      put(layer.el, prism(P, front, ring, inner, z, z + T))
      const boxes = layer.marks.boxes.map(([a, b, c, d, r]) => poly(ringAt(P, rrect(a, b, c, d, r), z + T)))
      const lines = layer.marks.lines.map(([a, y, b]) => open([P(a, y, z + T), P(b, y, z + T)]))
      layer.art.setAttribute('d', [...boxes, ...lines].join(''))
    })
    return moving
  })
  bag.add(B.unregister)

  function light() {
    const on = pick < 0 ? 3 : pick
    layers.forEach((layer, i) => {
      layer.el.sil.classList.toggle('hi', i === on)
      layer.art.classList.toggle('hi', i === on)
    })
    read.textContent = pick < 0 ? 'rest' : `layer ${pick + 1}`
  }
  light()

  bag.add(pointer(stage, {
    move: (p: Point) => {
      gap.t = REST_GAP + (spread - REST_GAP) * clamp((p[0] - 80) / 150, 0, 1)
      // Pick against where the layers are going, not where they are.
      const centre = (i: number) => P(W / 2, D / 2, i * (gap.t + T) + T)[1]
      pick = [0, 1, 2, 3].reduce((best, i) => (Math.abs(centre(i) - p[1]) < Math.abs(centre(best) - p[1]) ? i : best), 0)
      light()
      B.wake()
    },
    leave: () => { gap.t = REST_GAP; pick = -1; light(); B.wake() },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { spread = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[240, 190], [260, 150], [280, 100], null]

export function LineLayers(props: LineFigureProps) {
  return <LineFigure {...props} name="Line layers" mount={mount} range={[22, 32, 40]} tour={tour} />
}
