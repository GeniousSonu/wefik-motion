'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { setReducedMotion, type Mount, type Point, type Stage, type Stop } from '@/lib/wefik/iso'
import { cn } from '@/lib/utils'

const styleId = 'wefik-line-figure-style'
const css = `
.wefik-line { --line-ink: currentColor; --line-plate: var(--code, var(--background, Canvas)); --line-hi: var(--line-ink); }
.wefik-line :where(path, ellipse, circle) { fill: var(--line-plate); stroke: color-mix(in srgb, var(--line-ink) 48%, var(--line-plate)); stroke-width: 1.1; vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; transition: stroke 260ms; }
.wefik-line :where(.nf) { fill: none; }
.wefik-line :where(.fo) { stroke: none; }
.wefik-line :where(.sil) { stroke: color-mix(in srgb, var(--line-ink) 62%, var(--line-plate)); }
.wefik-line :where(.hi) { stroke: var(--line-hi); }
.wefik-line :where(.lo) { stroke: color-mix(in srgb, var(--line-ink) 28%, var(--line-plate)); }
.wefik-line :where(.dot) { stroke: none; fill: var(--line-hi); }
.wefik-line :where(.dot.m) { fill: color-mix(in srgb, var(--line-ink) 62%, var(--line-plate)); }
.wefik-line :where(.dot.off) { fill: color-mix(in srgb, var(--line-ink) 28%, var(--line-plate)); }
`

/** How long the hand that plays the figure takes to reach a stop, and how long it stays. */
const TRAVEL = 900
const DWELL = 1200

export type LineFigureProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'color'> & {
  /** Colour of the highlighted part, as a hex value. The line colour when left out. */
  accent?: string
  /** Colour of the lines, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** Colour inside the shapes, which should match the background behind the drawing. */
  surface?: string
  /** How strongly it answers, from 0 to 1. */
  intensity?: number
  /** Plays by itself until someone uses it. */
  autoplay?: boolean
  /** Names what is under the pointer in the corner. */
  showLabel?: boolean
}

export type LineFigureSetup = {
  mount: Mount
  /** The figure's own number at intensity 0, 0.5 and 1. */
  range: [number, number, number]
  /** Points of the 400 x 320 viewBox that autoplay and the arrow keys visit; null lets go. */
  tour: Stop[]
  name: string
}

export function LineFigure({ mount, range, tour, name, accent, color, surface, intensity = 0.5, autoplay = true, showLabel = true, className, style, ...props }: LineFigureProps & LineFigureSetup) {
  const root = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const read = useRef<HTMLSpanElement>(null)
  const stage = useRef<Stage | null>(null)
  const handle = useRef<ReturnType<Mount> | null>(null)
  const step = useRef(-1)
  const [held, setHeld] = useState(false)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root)
  const i = Math.min(1, Math.max(0, intensity))
  const value = i < 0.5 ? range[0] + (range[1] - range[0]) * i * 2 : range[1] + (range[2] - range[1]) * (i - 0.5) * 2
  const latest = useRef(value)
  const shown = useRef(true)

  useEffect(() => {
    latest.current = value
    handle.current?.set(value)
  }, [value])

  useEffect(() => {
    if (!document.getElementById(styleId)) {
      const sheet = document.createElement('style')
      sheet.id = styleId
      sheet.textContent = css
      document.head.appendChild(sheet)
    }
    setReducedMotion(!motionSafe)
    let frame = 0
    let last = 0
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      frame = 0
      // Some figures never settle, so the loop also has to stop when nobody can see it.
      if (!shown.current) return
      if (now && stage.current === mine && mine.tick?.(dt, now)) wake()
    }
    const wake = () => {
      // Without motion everything has already landed, so one pass draws it.
      if (!motionSafe) {
        mine.tick?.(0, performance.now())
        return
      }
      if (frame) return
      if (!last || performance.now() - last > 100) last = performance.now()
      frame = requestAnimationFrame(loop)
    }
    const mine: Stage = { wake }
    stage.current = mine
    step.current = -1
    handle.current = mount({ stage: mine, svg: svg.current!, read: read.current! }, latest.current)
    wake()
    return () => {
      cancelAnimationFrame(frame)
      handle.current?.destroy()
      handle.current = null
      stage.current = null
    }
  }, [mount, motionSafe])

  // A loop that stopped off screen starts again when the figure comes back.
  useEffect(() => {
    shown.current = onScreen
    if (onScreen) stage.current?.wake()
  }, [onScreen])

  useEffect(() => {
    if (!autoplay || !motionSafe || !onScreen || held || !tour.length) return
    let frame = 0
    let at: Point = [200, 320]
    let from = at
    let index = 0
    let since = performance.now()
    const play = (now: number) => {
      const stop = tour[index]
      const t = Math.min(1, Math.max(0, (now - since) / TRAVEL))
      if (stop) {
        const k = 1 - (1 - t) ** 3
        at = [from[0] + (stop[0] - from[0]) * k, from[1] + (stop[1] - from[1]) * k]
        if (t < 1) stage.current?.on?.move(at)
      } else if (t === 0) stage.current?.on?.leave()
      if (now - since > TRAVEL + DWELL) {
        index = (index + 1) % tour.length
        from = at
        since = now
        if (!tour[index]) stage.current?.on?.leave()
      }
      frame = requestAnimationFrame(play)
    }
    frame = requestAnimationFrame(play)
    return () => cancelAnimationFrame(frame)
  }, [autoplay, motionSafe, onScreen, held, tour])

  const move = (event: React.PointerEvent) => {
    const rect = svg.current!.getBoundingClientRect()
    const scale = Math.min(rect.width / 400, rect.height / 320)
    if (!scale) return
    setHeld(true)
    stage.current?.on?.move([200 + (event.clientX - rect.left - rect.width / 2) / scale, 160 + (event.clientY - rect.top - rect.height / 2) / scale])
  }
  const release = () => {
    setHeld(false)
    step.current = -1
    stage.current?.on?.leave()
  }
  const onKeyDown = (event: React.KeyboardEvent) => {
    const points = tour.filter((p): p is Point => p !== null)
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (event.key !== 'Escape' && by === undefined) return
    event.preventDefault()
    setHeld(true)
    if (by === undefined) {
      step.current = -1
      stage.current?.on?.leave()
    } else {
      step.current = step.current < 0 ? 0 : (step.current + by + points.length) % points.length
      stage.current?.on?.move(points[step.current])
    }
  }

  return (
    <div
      {...props}
      ref={root}
      role="group"
      tabIndex={0}
      aria-label={`${name}. Use the arrow keys to move through it.`}
      data-slot="line-figure"
      className={cn('wefik-line relative aspect-[5/4] w-full touch-pan-y rounded-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-current', className)}
      style={{ ...(color && { '--line-ink': color }), ...(surface && { '--line-plate': surface }), ...(accent && { '--line-hi': accent }), ...style } as React.CSSProperties}
      onPointerMove={(event) => (move(event), props.onPointerMove?.(event))}
      onPointerDown={(event) => (move(event), props.onPointerDown?.(event))}
      onPointerLeave={(event) => (release(), props.onPointerLeave?.(event))}
      onBlur={(event) => (release(), props.onBlur?.(event))}
      onKeyDown={(event) => (onKeyDown(event), props.onKeyDown?.(event))}
    >
      <svg ref={svg} aria-hidden="true" viewBox="0 0 400 320" className="absolute inset-0 h-full w-full" />
      <span ref={read} role="status" aria-live={held ? 'polite' : 'off'} className={cn('pointer-events-none absolute top-3 right-3 font-mono text-xs', !showLabel && 'sr-only')} />
    </div>
  )
}
