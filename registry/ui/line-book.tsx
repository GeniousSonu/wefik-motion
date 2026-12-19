'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, mk, open, pointer, poly, prism, proj, put, rad, register, rings, solid, tdone, tset, tval, tween, type Mount, type Stop } from '@/lib/wefik/iso'

/* An open book. Moving across it leafs through: left turns pages back, right turns them on. */
const N = 9, W = 70, D = 92, HALF = 4

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(30, 0.55, 1.6)
  fit(C, [[-W - 8, -6, -8], [W + 8, D + 6, -8], [W + 8, -6, 0], [-W - 8, D + 6, 0], [0, 0, W]], 200, 166)
  const P = proj(C), front = facing(C)
  let stagger = value, turned = HALF

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-W - 7, -5, W + 7, D + 5, 7, 2.4)
  put(solid(g), prism(P, front, br, bi, -8, -1))

  const angleOf = (i: number, done: number) => (i < done ? 178 - (i + N - done) * 2.6 : 2 + (N - 1 - i + done) * 2.6)
  const sheets = mk('g', {}, g)
  const pages = Array.from({ length: N }, (_, i) => {
    const grp = mk('g', {}, sheets)
    return { grp, sheet: mk('path', { class: 'sil' }, grp), text: mk('path', { class: 'nf lo' }, grp), a: tween(angleOf(i, HALF)), now: 0 }
  })

  /** A point on a page `r` out from the spine; the page bows as it goes. */
  function at(angle: number, r: number, y: number) {
    const bow = angle < 90 ? angle + 16 * (1 - r / W) : angle - 16 * (1 - r / W)
    return P(r * Math.cos(rad(angle)), y, r * Math.sin(rad(bow)))
  }

  const B = register(stage, (_dt, now) => {
    let moving = false
    for (const page of pages) {
      const a = (page.now = tval(page.a, now))
      const along = [0, 0.25, 0.5, 0.75, 1].map((t) => t * W)
      page.sheet.setAttribute('d', poly([...along.map((r) => at(a, r, 0)), ...[...along].reverse().map((r) => at(a, r, D))]))
      page.text.setAttribute('d', [22, 38, 54, 70].map((y) => open([at(a, 12, y), at(a, W * 0.45, y), at(a, W - 12, y)])).join(''))
      if (!tdone(page.a, now)) moving = true
    }
    // The page standing highest is painted last.
    const order = [...pages].sort((a, b) => Math.sin(rad(a.now)) - Math.sin(rad(b.now)))
    if (order.some((page, k) => sheets.children[k] !== page.grp)) order.forEach((page) => sheets.appendChild(page.grp))
    return moving
  })
  bag.add(B.unregister)

  function turn(to: number, named: boolean) {
    const now = performance.now()
    pages.forEach((page, i) => {
      tset(page.a, angleOf(i, to), now, Math.abs(i - turned) * stagger)
      const on = i === clamp(to, 0, N - 1)
      page.sheet.classList.toggle('hi', on)
      page.text.classList.toggle('hi', on)
    })
    turned = to
    read.textContent = named ? `page ${to + 1}` : 'rest'
    B.wake()
  }
  turn(HALF, false)

  bag.add(pointer(stage, {
    move: (p) => turn(clamp(Math.round((300 - p[0]) / 22), 0, N - 1), true),
    leave: () => turn(HALF, false),
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { stagger = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[270, 170], [120, 170], [200, 170], null]

export function LineBook(props: LineFigureProps) {
  return <LineFigure {...props} name="Line book" mount={mount} range={[20, 55, 100]} tour={tour} />
}
