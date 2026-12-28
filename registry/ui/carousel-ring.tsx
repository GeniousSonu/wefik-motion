'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'
import { onFrame } from '@/lib/wefik/wasp'

/** How far back the cards stand so that `count` of them, each `width` wide with a gap between, close into a ring. */
export const ringRadius = (count: number, width: number, gap: number) => (width + gap) / 2 / Math.tan(Math.PI / Math.max(count, 3))

export type CarouselRingProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Anything can be a card. Six to twelve make a good ring. */
  items: React.ReactNode[]
  /** What each card is called, in the same order. */
  labels?: string[]
  /** Size of a card in pixels. */
  itemWidth?: number
  itemHeight?: number
  /** Space between neighbours in pixels. */
  gap?: number
  /** Degrees the ring is tipped towards you. */
  tilt?: number
  /** Degrees a second it turns by itself. Negative goes the other way; 0 keeps it still. */
  speed?: number
  label?: string
}

export function CarouselRing({ items, labels, itemWidth = 170, itemHeight = 230, gap = 18, tilt = -8, speed = 8, label = 'Carousel', className, onKeyDown, ...props }: CarouselRingProps) {
  const root = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const turn = useRef({ angle: 0, goal: null as number | null, velocity: 0, held: false, over: false, x: 0, at: 0 })
  const [front, setFront] = useState(0)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const count = items.length
  const step = 360 / count
  const radius = Math.round(ringRadius(count, itemWidth, gap))

  useEffect(() => {
    if (!onScreen) return
    let shown = -1
    return onFrame((delta) => {
      const now = turn.current
      if (now.goal !== null) {
        now.angle += (now.goal - now.angle) * (motionSafe ? 1 - Math.exp(-7 * delta) : 1)
        if (Math.abs(now.goal - now.angle) < 0.05) now.goal = null
      } else if (!now.held) {
        now.angle += now.velocity * delta
        now.velocity *= Math.exp(-2.5 * delta)
        // It waits under the mouse, so a card can be read or clicked.
        if (motionSafe && !now.over && Math.abs(now.velocity) < 12) now.angle -= speed * delta
      }
      if (ring.current) {
        ring.current.style.transform = `translateZ(${-radius}px) rotateX(${tilt}deg) rotateY(${now.angle.toFixed(2)}deg)`
        for (const [index, card] of [...ring.current.children].entries()) {
          // 1 at the front, 0 at the back.
          const near = (Math.cos(((index * step + now.angle) * Math.PI) / 180) + 1) / 2
          ;(card as HTMLElement).style.opacity = String(Math.round((0.18 + near * 0.82) * 100) / 100)
        }
      }
      const next = ((Math.round(-now.angle / step) % count) + count) % count
      if (next !== shown) setFront((shown = next))
    })
  }, [onScreen, motionSafe, speed, radius, tilt, step, count])

  const go = (by: number) => {
    const now = turn.current
    const from = Math.round((now.goal ?? now.angle) / step)
    Object.assign(now, { goal: (from - by) * step, velocity: 0 })
  }
  const release = (event: React.PointerEvent) => {
    // Held still before letting go: it was put there, not thrown.
    if (event.timeStamp - turn.current.at > 80) turn.current.velocity = 0
    turn.current.held = false
  }

  return (
    <div
      {...props}
      ref={root}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      data-slot="carousel-ring"
      className={cn('flex w-full flex-col items-center gap-4 overflow-hidden text-neutral-950 dark:text-white', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
        if (!by) return
        event.preventDefault()
        go(by)
      }}
    >
      <div
        className="grid w-full cursor-grab touch-pan-y place-items-center select-none active:cursor-grabbing"
        style={{ height: itemHeight * 1.45, perspective: Math.max(radius * 3.2, 700) }}
        onPointerEnter={(event) => (turn.current.over = event.pointerType === 'mouse')}
        onPointerLeave={() => (turn.current.over = false)}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          Object.assign(turn.current, { held: true, goal: null, velocity: 0, x: event.clientX, at: event.timeStamp })
        }}
        onPointerMove={(event) => {
          const now = turn.current
          if (!now.held) return
          // The front of the ring keeps up with the finger.
          const by = ((event.clientX - now.x) / radius) * (180 / Math.PI)
          now.angle += by
          now.velocity = now.velocity * 0.6 + (by / (Math.max(event.timeStamp - now.at, 8) / 1000)) * 0.4
          now.x = event.clientX
          now.at = event.timeStamp
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <div ref={ring} className="relative transform-3d" style={{ width: itemWidth, height: itemHeight, transform: `translateZ(${-radius}px) rotateX(${tilt}deg)` }}>
          {items.map((item, index) => (
            <div key={index} role="group" aria-roledescription="slide" aria-label={labels?.[index] ?? `${index + 1} of ${count}`} aria-hidden={index !== front} inert={index !== front} className="absolute inset-0" style={{ transform: `rotateY(${Math.round(index * step * 100) / 100}deg) translateZ(${radius}px)` }}>
              {item}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Previous" onClick={() => go(-1)} className="grid size-9 place-items-center rounded-full border border-current/20 transition-colors hover:border-current/60">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <p className="min-w-32 text-center text-sm">{labels?.[front] ?? `${front + 1} of ${count}`}</p>
        <button type="button" aria-label="Next" onClick={() => go(1)} className="grid size-9 place-items-center rounded-full border border-current/20 transition-colors hover:border-current/60">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  )
}
