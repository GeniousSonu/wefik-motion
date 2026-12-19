'use client'

import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, mk, pointer, prism, proj, put, rad, reducedMotion, register, rings, seg, solid, spring, stepS, type Mount, type Stop } from '@/lib/wefik/iso'

/* A Newton's cradle. The pointer draws an end ball back; letting go sets it swinging. */
const N = 5, GAP = 19, LEN = 58, TOP = 82, R = 9.4, W = (N - 1) * GAP, REST = -24

const mount: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.38)
  fit(C, [[-56, -30, -10], [W + 56, 30, -10], [W + 56, -30, 0], [-56, 30, 0], [-46, -24, TOP + 6], [W + 46, -24, TOP + 6]], 200, 166)
  const P = proj(C), front = facing(C)
  let damp = value, held = false, amp = 0, phase = 0
  const pull = spring(REST)

  const g = mk('g', {}, svg)
  const [br, bi] = rings(-56, -30, W + 56, 30, 12, 2.4)
  put(solid(g), prism(P, front, br, bi, -10, 0))
  const post = (x: number, y: number) => {
    const [r, inner] = rings(x - 2.5, y - 2.5, x + 2.5, y + 2.5, 2.5, 0.8)
    put(solid(g), prism(P, front, r, inner, 0, TOP))
  }
  const rail = (y: number) => mk('path', { d: seg(P(-46, y, TOP), P(W + 46, y, TOP)), class: 'nf sil' }, g)
  post(-46, -20); post(W + 46, -20); rail(-20)
  const balls = Array.from({ length: N }, (_, i) => ({ x: i * GAP, wire: mk('path', { class: 'nf lo' }, g), ball: mk('ellipse', { rx: R * C.S * 0.92, ry: R * C.S * 0.92, class: 'sil' }, g) }))
  post(-46, 20); post(W + 46, 20); rail(20)

  function draw(angle: number) {
    balls.forEach((b, i) => {
      // Only the end ball on the side the swing has reached leaves the line.
      const a = (i === 0 && angle < 0) || (i === N - 1 && angle > 0) ? rad(angle) : 0
      const x = b.x + LEN * Math.sin(a), z = TOP - LEN * Math.cos(a)
      const at = P(x, 0, z)
      b.ball.setAttribute('cx', String(at[0]))
      b.ball.setAttribute('cy', String(at[1]))
      b.wire.setAttribute('d', seg(P(b.x, -20, TOP), at) + seg(at, P(b.x, 20, TOP)))
      const on = angle < 0 || (angle === 0 && !amp) ? i === 0 : i === N - 1
      b.ball.classList.toggle('hi', on)
    })
  }

  const B = register(stage, (dt) => {
    if (held || !amp) {
      const moving = stepS(pull, dt)
      draw(pull.x)
      return moving
    }
    phase += dt * 4.2
    amp *= Math.exp(-damp * dt)
    if (amp < 1.5) { amp = 0; pull.x = 0; pull.t = REST; return true }
    draw(amp * Math.cos(phase))
    return true
  })
  bag.add(B.unregister)
  read.textContent = 'rest'

  bag.add(pointer(stage, {
    move: (p) => {
      if (!held) pull.x = amp ? amp * Math.cos(phase) : pull.x
      held = true
      amp = 0
      pull.t = clamp((p[0] - 200) * 0.36, -42, 42)
      read.textContent = `pull ${Math.round(Math.abs(pull.t))}°`
      B.wake()
    },
    leave: () => {
      held = false
      if (!reducedMotion() && Math.abs(pull.x) > 4) { amp = Math.abs(pull.x); phase = pull.x < 0 ? Math.PI : 0 }
      else pull.t = REST
      read.textContent = 'rest'
      B.wake()
    },
  }))
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { damp = v }, destroy: bag.dispose }
}

const tour: Stop[] = [[105, 160], null, [295, 160], null]

export function LineCradle(props: LineFigureProps) {
  return <LineFigure {...props} name="Line cradle" mount={mount} range={[0.9, 0.4, 0.14]} tour={tour} />
}
