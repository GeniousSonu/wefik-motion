'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const styleId = 'wefik-lanyard-style'
const css = `
.wefik-lb { --strap: #4a4d55; --clip: #b9b9c1; --card: #f4f4f2; --ink: #121212; position: relative; width: 100%; height: 100%; min-height: 200px; overflow: hidden; touch-action: pan-y; }
.wefik-lb-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; filter: drop-shadow(0 8px 9px rgba(0, 0, 0, 0.28)); }
.wefik-lb-card { position: absolute; left: 0; top: 0; width: var(--cw); height: var(--ch); border-radius: var(--r); background: var(--card); color: var(--ink); box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.07), 0 20px 30px -14px rgba(0, 0, 0, 0.5); transform-origin: 0 0; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; will-change: transform; overflow: hidden; outline: none; }
.wefik-lb-card[data-held="true"] { cursor: grabbing; }
.wefik-lb-card:focus-visible { box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--ink), 0 20px 30px -14px rgba(0, 0, 0, 0.5); }
.wefik-lb-slot { position: absolute; left: 50%; top: 18px; width: 56px; height: 12px; margin-left: -28px; border-radius: 6px; background: color-mix(in srgb, var(--ink) 16%, var(--card)); box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35); }
.wefik-lb-media { position: absolute; left: 12px; right: 12px; top: 46px; bottom: 74px; display: grid; place-items: center; border-radius: calc(var(--r) - 4px); background: color-mix(in srgb, var(--ink) 8%, var(--card)); overflow: hidden; }
.wefik-lb-media > img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; -webkit-user-drag: none; }
.wefik-lb-media > svg { height: 92%; width: auto; pointer-events: none; }
.wefik-lb-text { position: absolute; left: 16px; right: 16px; bottom: 13px; display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; }
.wefik-lb-name { font-size: 1.06rem; font-weight: 650; letter-spacing: -0.02em; line-height: 1.15; }
.wefik-lb-role { margin-top: 2px; font-size: 0.78rem; color: color-mix(in srgb, var(--ink) 58%, transparent); }
.wefik-lb-tag { flex: none; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.62rem; letter-spacing: 0.06em; color: color-mix(in srgb, var(--ink) 50%, transparent); }
.wefik-lb-gloss { position: absolute; inset: 0; pointer-events: none; opacity: var(--gloss); background: linear-gradient(110deg, transparent 34%, rgba(255, 255, 255, 0.55) 50%, transparent 66%); background-size: 260% 100%; background-position: calc(50% + var(--tilt, 0) * -2.4%) 0; mix-blend-mode: soft-light; }
`

export type LanyardBadgeProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** Address of the photo on the card. */
  image?: string
  /** Describes the photo for people who cannot see it. */
  alt?: string
  /** Anything to show in the photo area instead of a photo, such as an SVG. */
  media?: React.ReactNode
  /** Name printed on the card. */
  name?: string
  /** Line under the name. */
  role?: string
  /** A small label in the corner, such as an ID number. */
  tag?: string
  /** Length of the straps down to the clip, in pixels. */
  ropeLength?: number
  /** Width of the card in pixels. The card is 1.5 times as tall. */
  cardWidth?: number
  /** Half the distance between the two strap anchors at the top, in pixels. */
  spread?: number
  /** Width of the straps in pixels. */
  strapWidth?: number
  /** How strongly the badge is pulled down, from 0.3 to 2. */
  gravity?: number
  /** How quickly the swing dies down, from 0.2 to 3. */
  damping?: number
  /** How much the badge is nudged when the pointer moves over it, from 0 to 3. */
  pull?: number
  /** Corner radius of the card in pixels. */
  radius?: number
  /** Strength of the shine that slides across the card as it turns, from 0 to 1. */
  gloss?: number
  /** The badge starts with a gentle swing. */
  swing?: boolean
  /** Colour of the straps, as a hex value. */
  strapColor?: string
  /** Colour of the card, as a hex value. */
  cardColor?: string
  /** Colour of the metal clip, as a hex value. */
  clipColor?: string
  /** Colour of the text on the card. Chosen to be readable on the card colour when left out. */
  textColor?: string
}

type Pin = { x: number; y: number; px: number; py: number; im: number }

const SEGMENTS = 9
const STEP = 1 / 180
// Distance from the card's top edge to the middle of its slot, and the clip's length, at full size.
const SLOT = 24
const CLIP = 34

function readableOn(hex: string) {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return undefined
  const full = match[1].length === 3 ? match[1].replace(/./g, '$&$&') : match[1]
  const value = parseInt(full, 16)
  const [r, g, b] = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((part) => {
    const channel = part / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#0a0a0a' : '#ffffff'
}

export function LanyardBadge({
  image,
  alt = '',
  media,
  name = 'Alex Rivera',
  role = 'Product Designer',
  tag = 'ID 0042',
  ropeLength = 110,
  cardWidth = 200,
  spread = 70,
  strapWidth = 16,
  gravity = 1,
  damping = 1,
  pull = 1,
  radius = 14,
  gloss = 0.5,
  swing = true,
  strapColor,
  cardColor,
  clipColor,
  textColor,
  className,
  style,
  ...props
}: LanyardBadgeProps) {
  const root = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const motionSafe = useMotionSafe()
  // The physics reads these every frame, so changing them does not restart the badge.
  const live = useRef({ gravity, damping, pull, strapWidth })
  const wake = useRef<VoidFunction>(() => undefined)

  useEffect(() => {
    live.current = { gravity, damping, pull, strapWidth }
    wake.current()
  }, [gravity, damping, pull, strapWidth])

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  // Two straps and a clip are chains of points that swing under gravity, and the card hangs from the clip. Everything is written straight to the page, so nothing re-renders.
  useEffect(() => {
    const box = root.current
    const face = card.current
    if (!box || !face) return
    const N = SEGMENTS
    const cardHeight = cardWidth * 1.5
    const stick0 = cardHeight - SLOT
    const pins: Pin[] = []
    for (let index = 0; index < 2 * N + 3; index++) pins.push({ x: 0, y: 0, px: 0, py: 0, im: 1 })
    // The left strap runs 0..N and the right one N+1..2N, and both end at the joint J (index N).
    const leftIdx: number[] = []
    const rightIdx: number[] = []
    for (let k = 0; k <= N; k++) leftIdx.push(k)
    for (let k = 0; k < N; k++) rightIdx.push(N + 1 + k)
    rightIdx.push(N)
    const J = pins[N]
    const P = pins[2 * N + 1]
    const B = pins[2 * N + 2]
    let W = 0
    let H = 0
    let s = 1
    let seg = 0
    let clip = 0
    let stick = 0
    let minJB = 0
    let held: { t: number; lx: number; tx: number; ty: number; pointer: number } | null = null
    let frame = 0
    let last = 0
    let calm = 0
    let acc = 0
    let visible = true
    let settling = false

    const place = () => {
      const cx = W / 2
      const ay = -6
      const jy = ropeLength * s
      seg = Math.hypot(spread * s, jy - ay) / N
      for (let k = 0; k <= N; k++) {
        const t = k / N
        const l = pins[leftIdx[k]]
        l.x = cx - spread * s * (1 - t)
        l.y = ay + (jy - ay) * t
        const r = pins[rightIdx[k]]
        r.x = cx + spread * s * (1 - t)
        r.y = ay + (jy - ay) * t
      }
      P.x = cx
      P.y = jy + clip
      B.x = cx
      B.y = jy + clip + stick
      for (const pin of pins) {
        pin.px = pin.x
        pin.py = pin.y
      }
    }

    const satisfy = (a: Pin, b: Pin, rest: number) => {
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.hypot(dx, dy) || 1e-6
      const w = a.im + b.im
      if (!w) return
      const diff = (d - rest) / (d * w)
      a.x += dx * diff * a.im
      a.y += dy * diff * a.im
      b.x -= dx * diff * b.im
      b.y -= dy * diff * b.im
    }

    const apart = (a: Pin, b: Pin, least: number) => {
      const d = Math.hypot(b.x - a.x, b.y - a.y)
      if (d < least) satisfy(a, b, least)
    }

    const grabPoint = (t: number, lx: number) => {
      const len = Math.hypot(B.x - P.x, B.y - P.y) || 1
      const ux = (B.x - P.x) / len
      const uy = (B.y - P.y) / len
      return { x: P.x + ux * t * len + uy * lx, y: P.y + uy * t * len - ux * lx }
    }

    const step = (h: number) => {
      const { gravity: pullDown, damping: slow, strapWidth: width } = live.current
      pins.forEach((pin) => {
        pin.im = 2.5
      })
      P.im = 1
      B.im = 1
      const anchorL = pins[0]
      const anchorR = pins[N + 1]
      anchorL.im = 0
      anchorR.im = 0
      const cx = W / 2
      anchorL.x = anchorL.px = cx - spread * s
      anchorR.x = anchorR.px = cx + spread * s
      anchorL.y = anchorL.py = anchorR.y = anchorR.py = -6

      const g = 1900 * pullDown * s
      const keep = Math.exp(-(settling ? 10 : 1.7 * slow) * h)
      const fastest = H * 0.05
      for (const pin of pins) {
        if (!pin.im) continue
        let vx = (pin.x - pin.px) * keep
        let vy = (pin.y - pin.py) * keep
        const speed = Math.hypot(vx, vy)
        if (speed > fastest) {
          vx *= fastest / speed
          vy *= fastest / speed
        }
        pin.px = pin.x
        pin.py = pin.y
        pin.x += vx
        pin.y += vy + g * h * h
      }

      if (held && !settling) {
        // The grabbed point eases toward the pointer, and the pull is shared between the top and bottom of the card.
        const point = grabPoint(held.t, held.lx)
        const ease = 1 - Math.exp(-22 * h)
        const dx = (held.tx - point.x) * ease
        const dy = (held.ty - point.y) * ease
        const share = (1 - held.t) * (1 - held.t) + held.t * held.t
        P.x += (dx * (1 - held.t)) / share
        P.y += (dy * (1 - held.t)) / share
        B.x += (dx * held.t) / share
        B.y += (dy * held.t) / share
      }

      const half = (cardWidth * s) / 2 + 4
      for (let pass = 0; pass < 12; pass++) {
        for (let k = 0; k < N; k++) {
          satisfy(pins[leftIdx[k]], pins[leftIdx[k + 1]], seg)
          satisfy(pins[rightIdx[k]], pins[rightIdx[k + 1]], seg)
        }
        // The two straps lie side by side where they meet.
        satisfy(pins[leftIdx[N - 1]], pins[rightIdx[N - 1]], width * s * 0.7)
        satisfy(J, P, clip)
        satisfy(P, B, stick)
        // The card cannot fold up against the clip.
        apart(J, B, minJB)
        // The walls keep the card in view.
        for (const pin of [P, B]) {
          pin.x = Math.max(half, Math.min(W - half, pin.x))
        }
        if (B.y > H - 4) B.y = H - 4
      }
    }

    const curve = (list: Pin[]) => {
      let d = `M${list[0].x.toFixed(1)} ${list[0].y.toFixed(1)}`
      for (let i = 1; i < list.length - 1; i++) {
        const mx = (list[i].x + list[i + 1].x) / 2
        const my = (list[i].y + list[i + 1].y) / 2
        d += `Q${list[i].x.toFixed(1)} ${list[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`
      }
      const end = list[list.length - 1]
      return `${d}L${end.x.toFixed(1)} ${end.y.toFixed(1)}`
    }

    const found: Record<string, Element | null> = {}
    const set = (key: string, attribute: string, value: string) => {
      found[key] ??= box.querySelector(`[data-part="${key}"]`)
      found[key]?.setAttribute(attribute, value)
    }

    const draw = () => {
      const left = curve(leftIdx.map((index) => pins[index]))
      const right = curve(rightIdx.map((index) => pins[index]))
      const width = live.current.strapWidth * s
      for (const [key, d] of [['strapL', left], ['strapR', right], ['stitchL', left], ['stitchR', right]] as const) set(key, 'd', d)
      set('strapL', 'stroke-width', String(width))
      set('strapR', 'stroke-width', String(width))
      set('stitchL', 'stroke-width', String(Math.max(0.8, width * 0.07)))
      set('stitchR', 'stroke-width', String(Math.max(0.8, width * 0.07)))
      set('clip', 'd', `M${J.x.toFixed(1)} ${J.y.toFixed(1)}L${P.x.toFixed(1)} ${P.y.toFixed(1)}`)
      set('clip', 'stroke-width', String(7 * s))
      set('clipHi', 'd', `M${J.x.toFixed(1)} ${J.y.toFixed(1)}L${P.x.toFixed(1)} ${P.y.toFixed(1)}`)
      set('clipHi', 'stroke-width', String(2 * s))
      // The crimp is a short wide metal cap over the straps' end.
      const cx = J.x + (P.x - J.x) * 0.34
      const cy = J.y + (P.y - J.y) * 0.34
      set('crimp', 'd', `M${(J.x - (P.x - J.x) * 0.12).toFixed(1)} ${(J.y - (P.y - J.y) * 0.12).toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}`)
      set('crimp', 'stroke-width', String(width * 1.35))
      const angle = Math.atan2(B.y - P.y, B.x - P.x) - Math.PI / 2
      face.style.transform = `translate(${P.x.toFixed(2)}px, ${P.y.toFixed(2)}px) rotate(${angle.toFixed(4)}rad) scale(${s.toFixed(4)}) translate(${-cardWidth / 2}px, ${-SLOT}px)`
      face.style.setProperty('--tilt', ((angle * 180) / Math.PI).toFixed(1))
    }

    const tick = (now: number) => {
      frame = 0
      if (!visible) return
      acc += Math.min(0.05, last ? (now - last) / 1000 : 1 / 60)
      last = now
      let count = 0
      while (acc >= STEP && count < 20) {
        step(STEP)
        acc -= STEP
        count++
      }
      if (count >= 20) acc = 0
      draw()
      let speed = 0
      for (const pin of pins) speed = Math.max(speed, Math.abs(pin.x - pin.px) + Math.abs(pin.y - pin.py))
      // Once the badge hangs still, the loop sleeps until someone touches it.
      calm = held || speed > 0.03 * s ? 0 : calm + 1
      if (calm < 60) frame = requestAnimationFrame(tick)
      else last = 0
    }
    wake.current = () => {
      calm = 0
      if (!frame && visible) {
        last = 0
        frame = requestAnimationFrame(tick)
      }
    }

    const fit = () => {
      const w = box.offsetWidth
      const h = box.offsetHeight
      if (!w || !h) return
      W = w
      H = h
      s = Math.max(0.3, Math.min(1, (H - 14) / (ropeLength + CLIP + stick0 + 8), W / (Math.max(cardWidth, spread * 2 + 40) * 1.15)))
      clip = CLIP * s
      stick = stick0 * s
      // Narrowest gap between the joint and the card's bottom, so the card can bend about 35 degrees but no further.
      minJB = Math.sqrt(clip * clip + stick * stick + 2 * clip * stick * Math.cos((35 * Math.PI) / 180))
      place()
      settling = true
      for (let count = 0; count < 500; count++) step(STEP)
      settling = false
      for (const pin of pins) {
        pin.px = pin.x
        pin.py = pin.y
      }
      // A gentle swing at the start, so the badge arrives alive.
      if (swing && motionSafe) {
        B.px = B.x - 1.1 * s
        P.px = P.x - 0.4 * s
      }
      draw()
      wake.current()
    }

    const local = (event: PointerEvent) => {
      const rect = box.getBoundingClientRect()
      const scale = rect.width / (box.offsetWidth || 1) || 1
      return [(event.clientX - rect.left) / scale, (event.clientY - rect.top) / scale]
    }
    let lastX = 0
    const down = (event: PointerEvent) => {
      if (event.button > 0) return
      const [x, y] = local(event)
      const len = Math.hypot(B.x - P.x, B.y - P.y) || 1
      const ux = (B.x - P.x) / len
      const uy = (B.y - P.y) / len
      const along = (x - P.x) * ux + (y - P.y) * uy
      const across = (x - P.x) * uy - (y - P.y) * ux
      held = { t: Math.max(0.02, Math.min(1, along / len)), lx: across, tx: x, ty: y, pointer: event.pointerId }
      face.dataset.held = 'true'
      wake.current()
      try {
        face.setPointerCapture(event.pointerId)
      } catch {
        // A pointer that is already gone cannot be captured; the drag still works while it is over the card.
      }
    }
    const move = (event: PointerEvent) => {
      const [x, y] = local(event)
      if (held && held.pointer === event.pointerId) {
        held.tx = x
        held.ty = y
        return
      }
      // Brushing past the card gives it a small push in the direction of travel.
      const push = Math.max(-1.2 * s, Math.min(1.2 * s, (x - lastX) * 0.02 * live.current.pull))
      lastX = x
      if (push && event.pointerType !== 'touch') {
        B.px -= push
        P.px -= push * 0.4
        wake.current()
      }
    }
    const up = (event: PointerEvent) => {
      if (!held || held.pointer !== event.pointerId) return
      held = null
      delete face.dataset.held
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      B.px += (event.key === 'ArrowLeft' ? 1 : -1) * 1.2 * s
      wake.current()
    }
    face.addEventListener('pointerdown', down)
    face.addEventListener('pointermove', move)
    face.addEventListener('pointerup', up)
    face.addEventListener('pointercancel', up)
    face.addEventListener('keydown', key)
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    const view = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      if (visible) wake.current()
    })
    view.observe(box)
    fit()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      view.disconnect()
      face.removeEventListener('pointerdown', down)
      face.removeEventListener('pointermove', move)
      face.removeEventListener('pointerup', up)
      face.removeEventListener('pointercancel', up)
      face.removeEventListener('keydown', key)
      wake.current = () => undefined
    }
  }, [ropeLength, cardWidth, spread, swing, motionSafe])

  const ink = textColor || (cardColor ? readableOn(cardColor) : undefined)
  const vars: Record<string, string | number> = { '--cw': `${cardWidth}px`, '--ch': `${cardWidth * 1.5}px`, '--r': `${radius}px`, '--gloss': gloss }
  if (strapColor) vars['--strap'] = strapColor
  if (cardColor) vars['--card'] = cardColor
  if (clipColor) vars['--clip'] = clipColor
  if (ink) vars['--ink'] = ink

  return (
    <div {...props} ref={root} data-slot="lanyard-badge" style={{ ...vars, ...style } as React.CSSProperties} className={cn('wefik-lb', className)}>
      <div ref={card} className="wefik-lb-card" tabIndex={0} role="group" aria-label={`${name}, ${role}. Drag to swing, or use the arrow keys.`}>
        <span aria-hidden="true" className="wefik-lb-slot" />
        <div className="wefik-lb-media">
          {media}
          {!media && image && <img src={image} alt={alt} draggable={false} />}
        </div>
        <div className="wefik-lb-text">
          <div>
            <div className="wefik-lb-name">{name}</div>
            <div className="wefik-lb-role">{role}</div>
          </div>
          {tag && <span className="wefik-lb-tag">{tag}</span>}
        </div>
        <span aria-hidden="true" className="wefik-lb-gloss" />
      </div>
      <svg aria-hidden="true" className="wefik-lb-svg" fill="none">
        <path data-part="strapL" style={{ stroke: 'var(--strap)' }} strokeLinejoin="round" />
        <path data-part="strapR" style={{ stroke: 'var(--strap)' }} strokeLinejoin="round" />
        <path data-part="stitchL" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
        <path data-part="stitchR" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
        <path data-part="crimp" style={{ stroke: 'var(--clip)' }} strokeLinecap="round" />
        <path data-part="clip" style={{ stroke: 'var(--clip)' }} strokeLinecap="round" />
        <path data-part="clipHi" stroke="rgba(255,255,255,0.7)" strokeLinecap="round" />
      </svg>
    </div>
  )
}
