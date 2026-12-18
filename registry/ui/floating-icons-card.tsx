'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-floating-icons-style'
const css = `
.wefik-fi { --surface: #050505; --panel: #0d0d0d; --ink: #fafafa; --muted: #8b8b8b; --grid: rgba(255, 255, 255, 0.07);
  width: var(--w); max-width: 100%; border-radius: var(--r); background: var(--surface); color: var(--ink); padding: 10px; box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06), 0 28px 50px -24px rgba(0, 0, 0, 0.6); }
.wefik-fi[data-tone="light"] { --surface: #f4f4f2; --panel: #ffffff; --ink: #121212; --muted: #75736d; --grid: rgba(0, 0, 0, 0.07); box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.06), 0 28px 50px -24px rgba(0, 0, 0, 0.3); }
.wefik-fi-stage { position: relative; overflow: hidden; border-radius: calc(var(--r) - 10px); background: var(--panel); aspect-ratio: var(--aspect); box-shadow: inset 0 0 0 1px var(--grid); isolation: isolate; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.wefik-fi-grid { position: absolute; inset: 0; pointer-events: none; background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px); background-size: 28px 28px; -webkit-mask-image: radial-gradient(ellipse 85% 85% at 50% 50%, #000 40%, transparent 100%); mask-image: radial-gradient(ellipse 85% 85% at 50% 50%, #000 40%, transparent 100%); }
.wefik-fi-slot { position: absolute; left: 0; top: 0; display: grid; place-items: center; width: var(--size); height: var(--size); cursor: grab; touch-action: none; will-change: transform; transform: translate3d(0, -200%, 0); }
.wefik-fi-slot[data-held="true"] { cursor: grabbing; z-index: 2; }
.wefik-fi-slot > * { max-width: 100%; max-height: 100%; pointer-events: none; -webkit-user-drag: none; }
.wefik-fi-copy { padding: 18px 12px 10px; }
.wefik-fi-title { font-size: 1.0625rem; font-weight: 500; letter-spacing: -0.015em; line-height: 1.3; }
.wefik-fi-desc { margin-top: 8px; font-size: 0.875rem; line-height: 1.55; color: var(--muted); text-wrap: pretty; }
`

export type FloatingIconsCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** The icons that drop in. Anything that fits in a square works: SVG, an image or an emoji. */
  icons: React.ReactNode[]
  /** Heading under the picture. */
  title?: string
  /** Text under the heading. */
  description?: string
  /** Width and height of each icon in pixels. */
  iconSize?: number
  /** How strongly the icons fall, from 0 to 3. 0 makes them float where you leave them. */
  gravity?: number
  /** How bouncy the icons and walls are, from 0 to 0.95. */
  bounce?: number
  /** Faint grid lines behind the icons. */
  grid?: boolean
  /** Dark or light card. */
  tone?: 'dark' | 'light'
  /** Width of the card in pixels. */
  width?: number
  /** Corner radius of the card in pixels. */
  radius?: number
  /** Width divided by height of the picture area. */
  aspect?: number
  /** Colour of the card frame, as a hex value. */
  surface?: string
  /** Colour of the picture area, as a hex value. */
  panel?: string
  /** Colour of the heading, as a hex value. */
  textColor?: string
}

type Body = { x: number; y: number; vx: number; vy: number; angle: number; r: number; entered: boolean }

export function FloatingIconsCard({
  icons,
  title = 'All Your Tools in One Place',
  description = 'Connect everything you use from a single interface. Faster, simpler, and seamless.',
  iconSize = 52,
  gravity = 1,
  bounce = 0.55,
  grid = true,
  tone = 'dark',
  width = 340,
  radius = 36,
  aspect = 1.3,
  surface,
  panel,
  textColor,
  className,
  style,
  ...props
}: FloatingIconsCardProps) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root)
  const visible = useRef(true)
  const wake = useRef<VoidFunction>(() => undefined)
  // The physics reads these every frame, so changing them does not restart the drop.
  const live = useRef({ gravity, bounce })

  useEffect(() => {
    live.current = { gravity, bounce }
    wake.current()
  }, [gravity, bounce])

  useEffect(() => {
    visible.current = onScreen
    if (onScreen) wake.current()
  }, [onScreen])

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  // Icons fall in from above, bump into the walls and each other, and can be grabbed and thrown. Positions are written straight to the page, so nothing re-renders.
  useEffect(() => {
    const area = stage.current
    if (!area) return
    const slots = [...area.querySelectorAll<HTMLElement>('[data-slot-icon]')]
    const radiusOf = iconSize / 2
    let seed = 7
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const startWidth = area.clientWidth || 300
    // Each icon starts above the picture at its own height, so they arrive one after another.
    const bodies: Body[] = slots.map((_, index) => ({
      x: radiusOf + random() * Math.max(1, startWidth - iconSize),
      y: -radiusOf - index * iconSize * 1.3,
      vx: (random() - 0.5) * 2,
      vy: 0,
      angle: (random() - 0.5) * 40,
      r: radiusOf,
      entered: false,
    }))
    let held: { index: number; pointer: number; dx: number; dy: number; tx: number; ty: number } | null = null
    let frame = 0
    let last = 0
    let calm = 0

    const place = () => {
      slots.forEach((slot, index) => {
        const body = bodies[index]
        slot.style.transform = `translate3d(${(body.x - body.r).toFixed(2)}px, ${(body.y - body.r).toFixed(2)}px, 0) rotate(${body.angle.toFixed(1)}deg)`
      })
    }

    const advance = (dt: number) => {
      const { gravity: pull, bounce: spring } = live.current
      const width = area.clientWidth
      const height = area.clientHeight
      const g = 0.55 * pull
      bodies.forEach((body, index) => {
        if (held?.index === index) {
          // The grabbed icon follows the pointer, and its speed is kept so it can be thrown.
          const nx = held.tx
          const ny = held.ty
          body.vx = body.vx * 0.5 + ((nx - body.x) / dt) * 0.5
          body.vy = body.vy * 0.5 + ((ny - body.y) / dt) * 0.5
          body.x = nx
          body.y = ny
        } else {
          body.vy += g * dt
          body.vx *= 0.9985 ** dt
          body.vy *= 0.9985 ** dt
          body.x += body.vx * dt
          body.y += body.vy * dt
        }
        if (body.y >= body.r) body.entered = true
        // The walls and floor hold the icons in. The top is open until an icon has dropped in.
        if (body.x < body.r) {
          body.x = body.r
          body.vx = Math.abs(body.vx) * spring
        } else if (body.x > width - body.r) {
          body.x = width - body.r
          body.vx = -Math.abs(body.vx) * spring
        }
        if (body.y > height - body.r) {
          body.y = height - body.r
          body.vy = -Math.abs(body.vy) * spring
          if (Math.abs(body.vy) < 0.8) body.vy = 0
          body.vx *= 0.985
        } else if (body.entered && body.y < body.r) {
          body.y = body.r
          body.vy = Math.abs(body.vy) * spring
        }
        body.angle += (body.vx / body.r) * 28 * dt
      })
      // Icons push each other apart like round balls.
      for (let first = 0; first < bodies.length; first++) {
        for (let second = first + 1; second < bodies.length; second++) {
          const a = bodies[first]
          const b = bodies[second]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const distance = Math.hypot(dx, dy) || 0.001
          const gap = (a.r + b.r) * 0.92
          if (distance >= gap) continue
          const nx = dx / distance
          const ny = dy / distance
          const aHeld = held?.index === first
          const bHeld = held?.index === second
          const share = aHeld ? [0, 1] : bHeld ? [1, 0] : [0.5, 0.5]
          const overlap = gap - distance
          a.x -= nx * overlap * share[0]
          a.y -= ny * overlap * share[0]
          b.x += nx * overlap * share[1]
          b.y += ny * overlap * share[1]
          const approach = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (approach < 0) {
            const impulse = -(1 + spring) * approach
            if (!aHeld) {
              a.vx -= nx * impulse * (bHeld ? 1 : 0.5)
              a.vy -= ny * impulse * (bHeld ? 1 : 0.5)
            }
            if (!bHeld) {
              b.vx += nx * impulse * (aHeld ? 1 : 0.5)
              b.vy += ny * impulse * (aHeld ? 1 : 0.5)
            }
          }
        }
      }
    }

    const tick = (time: number) => {
      frame = 0
      if (!visible.current) return
      const dt = Math.min(2, last ? (time - last) / 16.667 : 1)
      last = time
      advance(dt * 0.5)
      advance(dt * 0.5)
      place()
      const speed = bodies.reduce((total, body) => Math.max(total, Math.abs(body.vx) + Math.abs(body.vy)), 0)
      const gravityOn = live.current.gravity > 0
      // Once everything has settled the loop sleeps until someone touches the icons.
      calm = held || speed > (gravityOn ? 0.6 : 0.05) || bodies.some((body) => !body.entered) ? 0 : calm + 1
      if (calm < 40) frame = requestAnimationFrame(tick)
      else last = 0
    }
    wake.current = () => {
      calm = 0
      if (!frame && visible.current) {
        last = 0
        frame = requestAnimationFrame(tick)
      }
    }

    if (!motionSafe) {
      // Without animation the icons simply start out resting on the floor.
      for (let count = 0; count < 600; count++) advance(1)
      place()
    }

    const scaleOf = () => {
      const box = area.getBoundingClientRect()
      return { box, scale: box.width / (area.clientWidth || 1) || 1 }
    }
    const down = (event: PointerEvent) => {
      const slot = (event.target as HTMLElement).closest<HTMLElement>('[data-slot-icon]')
      if (!slot || event.button > 0) return
      const index = slots.indexOf(slot)
      const { box, scale } = scaleOf()
      const px = (event.clientX - box.left) / scale
      const py = (event.clientY - box.top) / scale
      const body = bodies[index]
      held = { index, pointer: event.pointerId, dx: body.x - px, dy: body.y - py, tx: body.x, ty: body.y }
      body.entered = true
      body.vx = 0
      body.vy = 0
      slot.dataset.held = 'true'
      slot.setPointerCapture(event.pointerId)
      wake.current()
    }
    const move = (event: PointerEvent) => {
      if (!held || held.pointer !== event.pointerId) return
      const { box, scale } = scaleOf()
      const body = bodies[held.index]
      held.tx = Math.min(area.clientWidth - body.r, Math.max(body.r, (event.clientX - box.left) / scale + held.dx))
      held.ty = Math.min(area.clientHeight - body.r, Math.max(body.r, (event.clientY - box.top) / scale + held.dy))
    }
    const up = (event: PointerEvent) => {
      if (!held || held.pointer !== event.pointerId) return
      const body = bodies[held.index]
      // A throw cannot be faster than a person could reasonably flick.
      body.vx = Math.max(-34, Math.min(34, body.vx))
      body.vy = Math.max(-34, Math.min(34, body.vy))
      delete slots[held.index].dataset.held
      held = null
      wake.current()
    }
    // Pressing on the empty picture drops everything again from the top.
    const again = (event: MouseEvent) => {
      if ((event.target as HTMLElement).closest('[data-slot-icon]')) return
      bodies.forEach((body, index) => {
        body.x = radiusOf + random() * Math.max(1, area.clientWidth - iconSize)
        body.y = -radiusOf - index * iconSize * 1.3
        body.vx = (random() - 0.5) * 2
        body.vy = 0
        body.entered = false
      })
      wake.current()
    }
    area.addEventListener('pointerdown', down)
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerup', up)
    area.addEventListener('pointercancel', up)
    area.addEventListener('dblclick', again)
    const observer = new ResizeObserver(() => wake.current())
    observer.observe(area)
    place()
    if (motionSafe) wake.current()
    return () => {
      area.removeEventListener('pointerdown', down)
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerup', up)
      area.removeEventListener('pointercancel', up)
      area.removeEventListener('dblclick', again)
      observer.disconnect()
      cancelAnimationFrame(frame)
      wake.current = () => {}
    }
  }, [motionSafe, iconSize, icons.length])

  const vars: Record<string, string | number> = { '--w': `${width}px`, '--r': `${radius}px`, '--size': `${iconSize}px`, '--aspect': aspect }
  if (surface) vars['--surface'] = surface
  if (panel) vars['--panel'] = panel
  if (textColor) {
    vars['--ink'] = textColor
    vars['--muted'] = `color-mix(in srgb, ${textColor} 50%, transparent)`
  }

  return (
    <div {...props} ref={root} data-slot="floating-icons-card" data-tone={tone} style={{ ...vars, ...style } as React.CSSProperties} className={cn('wefik-fi', className)}>
      <div ref={stage} className="wefik-fi-stage">
        {grid && <span aria-hidden="true" className="wefik-fi-grid" />}
        {icons.map((icon, index) => (
          <span key={index} data-slot-icon aria-hidden="true" className="wefik-fi-slot">
            {icon}
          </span>
        ))}
      </div>
      <div className="wefik-fi-copy">
        <h3 className="wefik-fi-title">{title}</h3>
        <p className="wefik-fi-desc">{description}</p>
      </div>
    </div>
  )
}
