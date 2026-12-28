'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'
import { onFrame } from '@/lib/wefik/wasp'

export interface CubeFace {
  src: string
  alt: string
}

/** Front, right, back, left, top, bottom: how each face is turned to its place, and how the cube turns to show it. */
const places = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)']
const views = [
  { x: -14, y: 24 },
  { x: -14, y: -66 },
  { x: -14, y: -156 },
  { x: -14, y: 114 },
  { x: -76, y: 24 },
  { x: 76, y: 24 },
]

/** The same angle, written so that it is the shortest way round from where the cube is. */
export const nearestTurn = (from: number, to: number) => to + Math.round((from - to) / 360) * 360

export type CubeGalleryProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Six pictures, in the order front, right, back, left, top, bottom. Fewer are repeated. */
  faces: CubeFace[]
  /** Length of an edge in pixels. It shrinks on narrow screens. */
  size?: number
  /** Degrees a second it drifts while nobody touches it. 0 keeps it still. */
  drift?: number
  /** Rounded corners of each face, in pixels. */
  radius?: number
  label?: string
}

export function CubeGallery({ faces, size = 260, drift = 12, radius = 6, label = 'Picture cube', className, onPointerDown, onKeyDown, ...props }: CubeGalleryProps) {
  const root = useRef<HTMLDivElement>(null)
  const cube = useRef<HTMLDivElement>(null)
  // Where it is, where it is heading, and how fast a throw left it turning.
  const state = useRef({ x: views[0].x, y: views[0].y, goal: null as { x: number; y: number } | null, vx: 0, vy: 0, held: false, idle: 0 })
  const last = useRef({ x: 0, y: 0, at: 0 })
  const [shown, setShown] = useState(0)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })

  useEffect(() => {
    if (!onScreen) return
    return onFrame((delta) => {
      const now = state.current
      if (now.goal) {
        const ease = motionSafe ? 1 - Math.exp(-7 * delta) : 1
        now.x += (now.goal.x - now.x) * ease
        now.y += (now.goal.y - now.y) * ease
        if (Math.abs(now.goal.x - now.x) + Math.abs(now.goal.y - now.y) < 0.05) now.goal = null
        now.idle = 0
      } else if (!now.held) {
        now.x = Math.min(Math.max(now.x + now.vx * delta, -85), 85)
        now.y += now.vy * delta
        const slow = Math.exp(-3 * delta)
        now.vx *= slow
        now.vy *= slow
        now.idle += delta
        if (motionSafe && now.idle > 2.5) now.y += drift * delta * Math.min(now.idle - 2.5, 1)
      }
      if (cube.current) cube.current.style.transform = `translateZ(calc(var(--edge) / -2)) rotateX(${now.x.toFixed(2)}deg) rotateY(${now.y.toFixed(2)}deg)`
    })
  }, [onScreen, motionSafe, drift])

  const go = (index: number) => {
    const next = (index + 6) % 6
    setShown(next)
    Object.assign(state.current, { goal: { x: views[next].x, y: nearestTurn(state.current.y, views[next].y) }, vx: 0, vy: 0 })
  }

  const all = Array.from({ length: 6 }, (_, index) => faces[index % faces.length])

  const release = (event: React.PointerEvent) => {
    // Held still before letting go: it was put there, not thrown.
    if (event.timeStamp - last.current.at > 80) Object.assign(state.current, { vx: 0, vy: 0 })
    state.current.held = false
  }

  return (
    <div
      {...props}
      ref={root}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      data-slot="cube-gallery"
      className={cn('@container flex w-full flex-col items-center gap-10 text-neutral-950 dark:text-white', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
        if (!step) return
        event.preventDefault()
        go(shown + step)
      }}
    >
      <div
        className="cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ '--edge': `min(${size}px, 58cqi)`, width: 'var(--edge)', height: 'var(--edge)', perspective: 'calc(var(--edge) * 3.6)' } as React.CSSProperties}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          event.currentTarget.setPointerCapture(event.pointerId)
          last.current = { x: event.clientX, y: event.clientY, at: event.timeStamp }
          Object.assign(state.current, { held: true, goal: null, vx: 0, vy: 0, idle: 0 })
        }}
        onPointerMove={(event) => {
          const now = state.current
          if (!now.held) return
          const seconds = Math.max(event.timeStamp - last.current.at, 8) / 1000
          const [dx, dy] = [(event.clientX - last.current.x) * 0.45, (event.clientY - last.current.y) * 0.45]
          now.y += dx
          now.x = Math.min(Math.max(now.x - dy, -85), 85)
          now.vy = now.vy * 0.6 + (dx / seconds) * 0.4
          now.vx = now.vx * 0.6 - (dy / seconds) * 0.4
          last.current = { x: event.clientX, y: event.clientY, at: event.timeStamp }
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <div ref={cube} className="relative size-full transform-3d" style={{ transform: `translateZ(calc(var(--edge) / -2)) rotateX(${views[0].x}deg) rotateY(${views[0].y}deg)` }}>
          {all.map((face, index) => (
            <img key={index} src={face.src} alt={face.alt} aria-hidden={index !== shown} draggable={false} className="absolute inset-0 size-full object-cover backface-hidden" style={{ transform: `${places[index]} translateZ(calc(var(--edge) / 2))`, borderRadius: radius }} />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Previous picture" onClick={() => go(shown - 1)} className="grid size-9 place-items-center rounded-full border border-current/20 transition-colors hover:border-current/60">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <p aria-live="polite" className="min-w-32 text-center text-sm">{all[shown].alt}</p>
        <button type="button" aria-label="Next picture" onClick={() => go(shown + 1)} className="grid size-9 place-items-center rounded-full border border-current/20 transition-colors hover:border-current/60">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  )
}
