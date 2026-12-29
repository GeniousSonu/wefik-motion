'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'
import { onFrame, spring } from '@/lib/wefik/wasp'
import { toCharacters } from '@/lib/wefik/wasp-text'

interface Body {
  node: HTMLElement
  /** The middle of the letter in its resting place, and how far it is from there now. */
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  turn: number
  spin: number
  radius: number
}

export type GravityTextProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  text: string
  /** What sets the letters loose. */
  trigger?: 'view' | 'click'
  /** Pull towards the floor. 1 is about what a hand-sized object does. */
  gravity?: number
  /** How much of its speed a letter keeps when it lands, from 0 to 0.9. */
  bounce?: number
  /** Label of the button that puts the letters back. */
  resetLabel?: string
}

/** Letters that fall, pile up and can be picked up and thrown. */
export function GravityText({ text, trigger = 'view', gravity = 1, bounce = 0.35, resetLabel = 'Put it back', className, onPointerDown, ...props }: GravityTextProps) {
  const root = useRef<HTMLDivElement>(null)
  const bodies = useRef<Body[]>([])
  const stopLoop = useRef<(() => void) | null>(null)
  const held = useRef<{ body: Body; x: number; y: number; at: number } | null>(null)
  const [loose, setLoose] = useState(false)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root)

  const show = (body: Body) => {
    body.node.style.transform = `translate(${body.x}px, ${body.y}px) rotate(${body.turn}rad)`
  }

  const run = () => {
    if (stopLoop.current) return
    let still = 0
    stopLoop.current = onFrame((delta) => {
      const box = root.current
      if (!box) return
      const [width, height] = [box.clientWidth, box.clientHeight]
      const all = bodies.current
      let busiest = 0
      // Two short steps a frame keep a fast letter from passing through another.
      for (let step = 0; step < 2; step++) {
        const dt = delta / 2
        for (const body of all) {
          if (held.current?.body === body) continue
          body.vy += 2400 * gravity * dt
          body.x += body.vx * dt
          body.y += body.vy * dt
          body.turn += body.spin * dt
          const [cx, cy] = [body.homeX + body.x, body.homeY + body.y]
          if (cy > height - body.radius) {
            body.y -= cy - (height - body.radius)
            body.vy = Math.abs(body.vy) < 60 ? 0 : -body.vy * bounce
            // On the floor a letter rolls: its turning and its sliding agree.
            body.vx *= 0.98
            body.spin = body.vx / body.radius
          }
          if (cx < body.radius || cx > width - body.radius) {
            body.x += cx < body.radius ? body.radius - cx : width - body.radius - cx
            body.vx *= -bounce
          }
        }
        for (let i = 0; i < all.length; i++) {
          for (let j = i + 1; j < all.length; j++) {
            const [a, b] = [all[i], all[j]]
            const dx = b.homeX + b.x - a.homeX - a.x
            const dy = b.homeY + b.y - a.homeY - a.y
            const apart = Math.hypot(dx, dy) || 0.01
            const overlap = a.radius + b.radius - apart
            if (overlap <= 0) continue
            const [nx, ny] = [dx / apart, dy / apart]
            const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
            const push = closing > 0 ? (closing * (1 + bounce)) / 2 : 0
            for (const [body, sign] of [[a, -1], [b, 1]] as const) {
              if (held.current?.body === body) continue
              body.x += (nx * overlap * sign) / 2
              body.y += (ny * overlap * sign) / 2
              body.vx += nx * push * sign
              body.vy += ny * push * sign
            }
          }
        }
      }
      for (const body of all) {
        busiest = Math.max(busiest, Math.hypot(body.vx, body.vy))
        show(body)
      }
      still = busiest < 45 && !held.current ? still + delta : 0
      // Settled: stop working until somebody touches it again.
      if (still > 0.6) {
        stopLoop.current?.()
        stopLoop.current = null
      }
    })
  }

  const drop = () => {
    const box = root.current
    if (!box || loose) return
    const outer = box.getBoundingClientRect()
    bodies.current = [...box.querySelectorAll<HTMLElement>('[data-letter]')].map((node, index) => {
      const rect = node.getBoundingClientRect()
      // A steady scatter: each letter leans its own way, the same on every visit.
      const lean = Math.sin(index * 12.9898) * 1
      return { node, homeX: rect.left - outer.left + rect.width / 2, homeY: rect.top - outer.top + rect.height / 2, x: 0, y: 0, vx: lean * 130, vy: -Math.abs(lean) * 160, turn: 0, spin: lean * 5, radius: Math.max(rect.width, rect.height * 0.62) / 2 }
    })
    setLoose(true)
    run()
  }

  const reset = () => {
    stopLoop.current?.()
    held.current = null
    const from = bodies.current.map(({ x, y, turn }) => ({ x, y, turn: Math.atan2(Math.sin(turn), Math.cos(turn)) }))
    const ease = spring({ stiffness: 120, damping: 16 })
    let time = 0
    stopLoop.current = onFrame((delta) => {
      time += delta
      const left = 1 - ease(time / ease.duration!)
      bodies.current.forEach((body, index) => {
        Object.assign(body, { x: from[index].x * left, y: from[index].y * left, turn: from[index].turn * left })
        show(body)
      })
      if (time < ease.duration!) return
      stopLoop.current?.()
      stopLoop.current = null
      bodies.current.forEach((body) => (body.node.style.transform = ''))
      setLoose(false)
    })
  }

  // Falls once, when it is first seen.
  const fallen = useRef(false)
  useEffect(() => {
    if (trigger !== 'view' || !motionSafe || !onScreen || fallen.current) return
    const timer = setTimeout(() => {
      fallen.current = true
      drop()
    }, 900)
    return () => clearTimeout(timer)
    // `drop` reads the page as it is when the timer ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger, motionSafe, onScreen])
  useEffect(() => () => stopLoop.current?.(), [])

  const grab = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event)
    const node = (event.target as Element).closest<HTMLElement>('[data-letter]')
    if (!node || !motionSafe) return
    if (!loose) return drop()
    const body = bodies.current.find((each) => each.node === node)
    if (!body) return
    node.setPointerCapture(event.pointerId)
    held.current = { body, x: event.clientX, y: event.clientY, at: event.timeStamp }
    run()
  }
  const drag = (event: React.PointerEvent) => {
    const grip = held.current
    if (!grip) return
    const seconds = Math.max(event.timeStamp - grip.at, 8) / 1000
    const [dx, dy] = [event.clientX - grip.x, event.clientY - grip.y]
    grip.body.x += dx
    grip.body.y += dy
    // A running average, so letting go throws at the speed of the hand and not of its last twitch.
    grip.body.vx = grip.body.vx * 0.6 + (dx / seconds) * 0.4
    grip.body.vy = grip.body.vy * 0.6 + (dy / seconds) * 0.4
    Object.assign(grip, { x: event.clientX, y: event.clientY, at: event.timeStamp })
  }
  const release = (event: React.PointerEvent) => {
    // Held still before letting go: it was put there, not thrown.
    if (held.current && event.timeStamp - held.current.at > 80) Object.assign(held.current.body, { vx: 0, vy: 0 })
    held.current = null
  }

  return (
    <div {...props} ref={root} data-slot="gravity-text" onPointerDown={grab} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} className={cn('relative h-80 w-full overflow-hidden text-6xl leading-none font-bold tracking-tight select-none', className)}>
      <p className="sr-only">{text}</p>
      <p aria-hidden="true" className="text-center">
        {text.split(' ').map((word, index) => (
          <span key={index} className="inline-block whitespace-nowrap">
            {toCharacters(word).map((letter, at) => (
              <span key={at} data-letter className={cn('inline-block will-change-transform', loose && 'cursor-grab touch-none active:cursor-grabbing')}>
                {letter}
              </span>
            ))}
            {'\u00a0'}
          </span>
        ))}
      </p>
      {motionSafe && (
        <button type="button" onClick={loose ? reset : drop} className="absolute top-3 right-3 h-8 rounded-md border border-current/20 px-3 text-xs font-medium tracking-normal opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100">
          {loose ? resetLabel : 'Let go'}
        </button>
      )}
    </div>
  )
}
