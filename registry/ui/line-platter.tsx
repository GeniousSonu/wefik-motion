'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, circ, disposer, facing, fit, flatDot, mk, open, place, pointer, poly, prism, proj, put, reducedMotion, register, ringAt, rings, solid, spring, stepS, type Mount, type Point, type Stop } from '@/lib/wefik/iso'

/* A platter on a deck with a tone arm. Moving across it pushes it round; friction slows it into a notch. */
const R = 56, NOTCH = 12, STEP = (Math.PI * 2) / NOTCH

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.45)
  fit(C, [[-70, -70, -14], [86, 70, -14], [86, -70, 0], [-70, 70, 0], [70, -60, 34]], 200, 166)
  const P = proj(C), front = facing(C)
  let friction = value, angle = 0, speed = 0, last: Point | null = null, held = false
  const settle = spring(0)

  const g = mk('g', {}, svg)
  const [dr, di] = rings(-70, -70, 86, 70, 14, 2.4)
  put(solid(g), prism(P, front, dr, di, -14, 0))
  const platter = solid(g)
  put(platter, prism(P, front, circ(R, 64), circ(R - 3, 64), 0, 9))
  for (const r of [46, 37, 28]) mk('path', { d: poly(ringAt(P, circ(r, 48), 9)), class: 'nf lo' }, g)
  mk('path', { d: poly(ringAt(P, circ(17, 36), 9)), class: 'nf' }, g)
  const dots = Array.from({ length: NOTCH }, () => flatDot(g, C, 1.6, 'dot off'))
  const hole = flatDot(g, C, 3, 'dot m')
  put(solid(g), prism(P, front, circ(3, 16), null, 9, 15))

  // The arm never moves: a post, a bent bar and a head resting over the outer grooves.
  const post = circ(8, 24).map((q) => ({ ...q, u: q.u + 70, v: q.v - 52 }))
  put(solid(g), prism(P, front, post, null, 0, 18))
  mk('path', { d: open([P(70, -52, 24), P(68, -6, 24), P(46, 20, 14)]), class: 'nf sil' }, g)
  const [hr, hi] = rings(40, 16, 52, 30, 3, 1.4)
  put(solid(g), prism(P, front, hr, hi, 10, 16))
  for (const x of [66, 78]) mk('path', { d: poly(ringAt(P, circ(3.5, 20).map((q) => ({ ...q, u: q.u + x, v: q.v + 56 })), 0)), class: 'nf lo' }, g)

  function draw() {
    const notch = ((Math.round(angle / STEP) % NOTCH) + NOTCH) % NOTCH
    dots.forEach((el, k) => {
      const a = angle + k * STEP
      place(el, P(Math.cos(a) * 51, Math.sin(a) * 51, 9))
      el.setAttribute('class', k === 0 ? 'dot' : 'dot off')
    })
    place(hole, P(Math.cos(angle + 0.6) * 11, Math.sin(angle + 0.6) * 11, 9))
    if (held) read.textContent = `notch ${notch + 1}`
  }

  const B = register(stage, (dt) => {
    let moving = false
    if (Math.abs(speed) > 0.6) {
      angle += speed * dt
      speed *= Math.exp(-friction * dt)
      settle.x = settle.t = angle
      moving = true
    } else {
      speed = 0
      settle.t = Math.round(angle / STEP) * STEP
      moving = stepS(settle, dt)
      angle = settle.x
    }
    draw()
    return moving
  })
  bag.add(B.unregister)
  read.textContent = 'rest'

  bag.add(pointer(stage, {
    move: (p) => {
      // The first touch gives one click; after that the push follows the hand.
      const push = last ? p[0] - last[0] + (p[1] - last[1]) * 0.5 : 14
      held = true
      last = p
      platter.sil.classList.add('hi')
      if (reducedMotion()) angle = settle.x = settle.t = (Math.round(angle / STEP) + Math.sign(push)) * STEP
      else speed = Math.max(-9, Math.min(9, speed + push * 0.09))
      draw()
      B.wake()
    },
    leave: () => { held = false; last = null; platter.sil.classList.remove('hi'); read.textContent = 'rest'; B.wake() },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { friction = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[140, 160], [260, 150], [170, 175], null]

export function LinePlatter(props: LineFigureProps) {
  return <LineFigure {...props} name="Line platter" mount={mount} range={[3.2, 1.8, 0.8]} tour={tour} />
}
