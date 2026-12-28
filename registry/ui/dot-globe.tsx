'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'
import { onFrame } from '@/lib/wefik/wasp'

type Vec = [number, number, number]
export type Place = [latitude: number, longitude: number]

/** A place on a ball of radius 1. Longitude 0 faces the viewer, east is to the right. */
export function toBall([latitude, longitude]: Place): Vec {
  const [lat, lng] = [(latitude * Math.PI) / 180, (longitude * Math.PI) / 180]
  return [Math.cos(lat) * Math.sin(lng), -Math.sin(lat), Math.cos(lat) * Math.cos(lng)]
}

/** Dots spread evenly over a ball, with no crowding at the poles. */
export function evenDots(count: number): Vec[] {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - ((index + 0.5) / count) * 2
    const ring = Math.sqrt(1 - y * y)
    return [Math.cos(golden * index) * ring, y, Math.sin(golden * index) * ring]
  })
}

export type DotGlobeProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Places to mark. */
  places?: Place[]
  /** Pairs of places joined by an arc, with a light that travels along it. */
  routes?: [from: Place, to: Place][]
  dots?: number
  /** Radius of a dot at the front, in pixels. */
  dotSize?: number
  /** Degrees a second. */
  speed?: number
  /** Degrees the globe leans towards you. */
  tilt?: number
  /** Longitude that faces you at first. */
  start?: number
  /** Colour of the dots. The text colour when left out. */
  color?: string
  /** Colour of the marks and routes. */
  accent?: string
  /** What it shows, for screen readers. */
  label?: string
}

export function DotGlobe({ places = [], routes = [], dots = 1100, dotSize = 1.5, speed = 9, tilt = 18, start = 10, color, accent = '#e4572e', label = 'Globe', className, style, ...props }: DotGlobeProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const spin = useRef({ angle: -start, velocity: 0, held: false, x: 0, at: 0 })
  const latest = useRef({ places, routes })
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })

  useEffect(() => {
    latest.current = { places, routes }
  })

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context || !onScreen) return
    const cloud = evenDots(Math.round(dots))
    let size = 0
    let ink = ''
    const measure = () => {
      const density = Math.min(devicePixelRatio || 1, 2)
      size = element.clientWidth
      element.width = element.height = Math.round(size * density)
      context.setTransform(density, 0, 0, density, 0, 0)
      ink = getComputedStyle(element).color
    }
    measure()
    const sizes = new ResizeObserver(measure)
    sizes.observe(element)
    // The theme is a class on the page, so a change of it repaints the dots.
    const theme = new MutationObserver(measure)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    const lean = (tilt * Math.PI) / 180
    let time = 0

    const stop = onFrame((delta) => {
      const now = spin.current
      time += delta
      if (!now.held) {
        now.angle += now.velocity * delta
        now.velocity *= Math.exp(-2.5 * delta)
        if (motionSafe && Math.abs(now.velocity) < 12) now.angle += speed * delta
      }
      const turn = (now.angle * Math.PI) / 180
      const [ct, st, cl, sl] = [Math.cos(turn), Math.sin(turn), Math.cos(lean), Math.sin(lean)]
      const radius = size * 0.44
      const place = ([x, y, z]: Vec, out = 1): Vec => {
        const [tx, tz] = [x * ct + z * st, z * ct - x * st]
        return [size / 2 + tx * radius * out, size / 2 + (y * cl + tz * sl) * radius * out, (tz * cl - y * sl) * out]
      }
      context.clearRect(0, 0, size, size)
      context.fillStyle = ink
      for (const dot of cloud) {
        const [x, y, z] = place(dot)
        // The far side shows through, faintly, so it reads as a ball and not a disc.
        context.globalAlpha = z > 0 ? 0.25 + z * 0.65 : 0.09
        const r = dotSize * (0.65 + Math.max(z, 0) * 0.45) * (size / 420)
        context.beginPath()
        context.arc(x, y, r, 0, 7)
        context.fill()
      }
      context.strokeStyle = context.fillStyle = accent
      latest.current.routes.forEach(([from, to], index) => {
        const [a, b] = [toBall(from), toBall(to)]
        const angle = Math.acos(Math.min(Math.max(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1), 1)) || 0.001
        const at = (t: number) => {
          const [wa, wb] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)]
          return place([a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb], 1 + Math.sin(t * Math.PI) * angle * 0.16)
        }
        const head = motionSafe ? (time * 0.28 + index * 0.37) % 1.35 : 2
        context.lineWidth = 1.4
        let before = at(0)
        for (let i = 1; i <= 40; i++) {
          const next = at(i / 40)
          const near = head - i / 40
          context.globalAlpha = (next[2] > 0 ? 1 : 0.12) * (near > 0 && near < 0.3 ? 1 : 0.35)
          context.beginPath()
          context.moveTo(before[0], before[1])
          context.lineTo(next[0], next[1])
          context.stroke()
          before = next
        }
      })
      latest.current.places.forEach((spot, index) => {
        const [x, y, z] = place(toBall(spot))
        if (z < 0) return
        const pulse = motionSafe ? (time * 0.6 + index * 0.31) % 1 : 0.4
        context.globalAlpha = Math.min(z * 4, 1)
        context.beginPath()
        context.arc(x, y, 3.2 * (size / 420) + 0.6, 0, 7)
        context.fill()
        context.globalAlpha *= (1 - pulse) * 0.6
        context.lineWidth = 1.2
        context.beginPath()
        context.arc(x, y, 4 + pulse * 14 * (size / 420), 0, 7)
        context.stroke()
      })
      context.globalAlpha = 1
    })
    return () => {
      stop()
      sizes.disconnect()
      theme.disconnect()
    }
  }, [onScreen, motionSafe, dots, dotSize, speed, tilt, color, accent])

  const release = (event: React.PointerEvent) => {
    // Held still before letting go: it was put there, not thrown.
    if (event.timeStamp - spin.current.at > 80) spin.current.velocity = 0
    spin.current.held = false
  }

  return (
    <div
      {...props}
      ref={root}
      data-slot="dot-globe"
      className={cn('aspect-square w-full max-w-md cursor-grab touch-pan-y text-neutral-900 active:cursor-grabbing dark:text-neutral-100', className)}
      style={{ ...(color && { color }), ...style }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event)
        event.currentTarget.setPointerCapture(event.pointerId)
        Object.assign(spin.current, { held: true, velocity: 0, x: event.clientX, at: event.timeStamp })
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event)
        const now = spin.current
        if (!now.held) return
        const by = ((event.clientX - now.x) / event.currentTarget.clientWidth) * 130
        now.angle += by
        now.velocity = now.velocity * 0.6 + (by / (Math.max(event.timeStamp - now.at, 8) / 1000)) * 0.4
        now.x = event.clientX
        now.at = event.timeStamp
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event)
        release(event)
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event)
        release(event)
      }}
    >
      <canvas ref={canvas} role="img" aria-label={label} className="size-full" />
    </div>
  )
}
