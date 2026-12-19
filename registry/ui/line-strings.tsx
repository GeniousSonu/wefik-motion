'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, flatDot, mk, open, place, pointer, poly, prism, proj, put, reducedMotion, register, rings, solid, unproj, type Mount, type Stop } from '@/lib/wefik/iso'

/* Strings over two bridges. Crossing one plucks it, and it rings until it dies away. */
const N = 7, PITCH = 13, L = 150, Z = 18, EXT = N * PITCH, REST = 2

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.5)
  fit(C, [[-18, -10, -16], [L + 18, EXT + 10, -16], [L + 18, -10, 0], [-18, EXT + 10, 0], [0, 0, Z + 10]], 200, 166)
  const P = proj(C), front = facing(C)
  let decay = value, over = -1

  const g = mk('g', {}, svg)
  const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r: number) => {
    const [ring, inner] = rings(x0, y0, x1, y1, r, 2)
    put(solid(g), prism(P, front, ring, inner, z0, z1))
  }
  box(-18, -10, L + 18, EXT + 10, -16, 0, 16)
  mk('path', { d: poly(Array.from({ length: 32 }, (_, k) => P(L / 2 + Math.cos((k / 32) * 6.283) * 26, EXT / 2 + Math.sin((k / 32) * 6.283) * 26, 0))), class: 'nf lo' }, g)
  box(0, 0, 8, EXT, 0, Z, 3)
  const strings = Array.from({ length: N }, (_, k) => ({ y: (k + 0.5) * PITCH, amp: 0, age: 0, path: mk('path', { class: 'nf' }, g), peg: null as SVGEllipseElement | null }))
  box(L - 8, 0, L, EXT, 0, Z, 3)
  for (const s of strings) {
    s.peg = flatDot(g, C, 1.8, 'dot m')
    place(s.peg, P(L - 4, s.y, Z))
  }

  function draw(s: (typeof strings)[number], k: number) {
    // At rest one string is held a little off its line.
    const bend = s.amp ? s.amp * Math.cos(s.age * 34) : k === REST && over < 0 ? 5 : 0
    s.path.setAttribute('d', open(Array.from({ length: 13 }, (_, i) => P(4 + (i / 12) * (L - 8), s.y, Z + bend * Math.sin((i / 12) * Math.PI)))))
  }

  const B = register(stage, (dt) => {
    let moving = false
    strings.forEach((s, k) => {
      s.age += dt
      s.amp *= Math.exp(-decay * dt)
      if (s.amp < 0.15) s.amp = 0
      else moving = true
      draw(s, k)
    })
    return moving
  })
  bag.add(B.unregister)

  function light(k: number) {
    strings.forEach((s, i) => s.path.classList.toggle('hi', i === (k < 0 ? REST : k)))
    read.textContent = k < 0 ? 'rest' : `string ${k + 1}`
  }
  light(-1)

  bag.add(pointer(stage, {
    move: (p) => {
      const k = clamp(Math.floor(unproj(C, p[0], p[1], Z)[1] / PITCH), 0, N - 1)
      if (k === over) return
      over = k
      strings[k].amp = reducedMotion() ? 0 : 13
      strings[k].age = 0
      light(k)
      draw(strings[REST], REST)
      B.wake()
    },
    leave: () => { over = -1; light(-1); draw(strings[REST], REST); B.wake() },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { decay = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[240, 120], [215, 145], [185, 170], [155, 195], null]

export function LineStrings(props: LineFigureProps) {
  return <LineFigure {...props} name="Line strings" mount={mount} range={[3, 1.3, 0.5]} tour={tour} />
}
