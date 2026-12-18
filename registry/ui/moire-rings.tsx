'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type MoireMode = 'rings' | 'lines'

export type MoireRingsProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Colour behind the patterns. */
  background?: string
  /** Colours of the patterns, one each. They repeat if there are more patterns than colours. */
  colors?: string[]
  /** Rings that spread out from a point, or straight lines that turn about it. */
  mode?: MoireMode
  /** How many patterns overlap, from 2 to 4. */
  layers?: number
  /** Distance between rings or lines in pixels. */
  gap?: number
  /** Thickness of a ring or line in pixels. */
  lineWidth?: number
  /** How fast the patterns move. 0 holds them still. */
  speed?: number
  /** How far apart the centres wander, as a fraction of the shorter side. */
  spread?: number
  /** How much the spacing slowly swells and shrinks, from 0 to 1. */
  breathe?: number
  /** Brightness of each pattern, from 0 to 1. */
  opacity?: number
  /** Let the first pattern follow the pointer. */
  follow?: boolean
  /** Draw dark patterns with normal blending, for a pale background. */
  lightMode?: boolean
}

const DEFAULT_COLORS = ['#22d3ee', '#f472b6', '#facc15']

export function MoireRings({
  background = '#06070d',
  colors,
  mode = 'rings',
  layers = 2,
  gap = 10,
  lineWidth = 1,
  speed = 0.4,
  spread = 0.3,
  breathe = 0.3,
  opacity = 0.7,
  follow = true,
  lightMode = false,
  className,
  style,
  children,
  ...props
}: MoireRingsProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const palette = colors && colors.length > 0 ? colors : DEFAULT_COLORS
  const paletteKey = palette.join('|')
  const settings = { mode, layers, gap, lineWidth, speed, spread, breathe, opacity, follow, lightMode }
  const live = useRef(settings)

  useEffect(() => {
    live.current = settings
  })

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!root || !canvas || !ctx) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const inks = paletteKey.split('|')
    const pointer = { x: 0, y: 0, on: false }
    const lead = { x: 0, y: 0, mix: 0 }
    let W = 1
    let H = 1
    let dpr = 1
    let raf = 0
    let last = 0
    let visible = true
    let t = 0

    const draw = (dt: number) => {
      const s = live.current
      const side = Math.min(W, H)
      t += dt * s.speed
      const count = Math.round(Math.min(4, Math.max(2, s.layers)))
      lead.mix += ((pointer.on && s.follow ? 1 : 0) - lead.mix) * (1 - Math.exp(-dt / 0.35))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = s.lightMode ? 'source-over' : 'lighter'
      ctx.globalAlpha = s.opacity
      ctx.lineWidth = s.lineWidth
      const reach = Math.hypot(W, H)
      for (let g = 0; g < count; g++) {
        let cx = W / 2 + s.spread * side * Math.cos(t * (0.6 + 0.4 * g) + g * 2.4)
        let cy = H / 2 + s.spread * side * Math.sin(t * (0.5 + 0.3 * g) + g * 1.7)
        if (g === 0) {
          // The first centre drifts toward the pointer and back when it leaves.
          lead.x += ((pointer.on ? pointer.x : cx) - lead.x) * (1 - Math.exp(-dt / 0.2))
          lead.y += ((pointer.on ? pointer.y : cy) - lead.y) * (1 - Math.exp(-dt / 0.2))
          cx += (lead.x - cx) * lead.mix
          cy += (lead.y - cy) * lead.mix
        }
        const spacing = Math.max(3, s.gap * (1 + s.breathe * 0.25 * Math.sin(t * 0.8 + g * 1.9)))
        ctx.strokeStyle = inks[g % inks.length]
        ctx.beginPath()
        if (s.mode === 'rings') {
          const far = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy))
          const offset = (t * spacing * 2.2) % spacing
          for (let r = offset + 1; r < far; r += spacing) {
            ctx.moveTo(cx + r, cy)
            ctx.arc(cx, cy, r, 0, Math.PI * 2)
          }
        } else {
          const angle = t * 0.15 * (g + 1) * (g % 2 ? -1 : 1) + g * 0.6
          const nx = Math.cos(angle)
          const ny = Math.sin(angle)
          const offset = (t * spacing * 1.4) % spacing
          for (let d = -reach + offset; d < reach; d += spacing) {
            const mx = cx + nx * d
            const my = cy + ny * d
            ctx.moveTo(mx - ny * reach, my + nx * reach)
            ctx.lineTo(mx + ny * reach, my - nx * reach)
          }
        }
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      draw(dt)
      raf = requestAnimationFrame(frame)
    }
    const wake = () => {
      if (raf || !visible || document.hidden || reduce) return
      last = 0
      raf = requestAnimationFrame(frame)
    }
    const resize = () => {
      W = Math.max(1, root.clientWidth)
      H = Math.max(1, root.clientHeight)
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      if (reduce) draw(0)
      else wake()
    }
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      pointer.on = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height
    }
    const onLeave = () => {
      pointer.on = false
    }

    const resizer = new ResizeObserver(resize)
    resizer.observe(root)
    const view = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      wake()
    })
    view.observe(root)
    document.addEventListener('visibilitychange', wake)
    if (!reduce) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
    }
    resize()

    return () => {
      cancelAnimationFrame(raf)
      resizer.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [paletteKey])

  return (
    <div {...props} ref={rootRef} style={{ background, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 block h-full w-full" />
      {children}
    </div>
  )
}
