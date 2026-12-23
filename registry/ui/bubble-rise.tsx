'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
type Bubble = { x: number; y: number; r: number; vy: number; vx: number; phase: number; opacity: number }

export type BubbleRiseProps = React.ComponentProps<'div'> & {
  count?: number
  color?: string
  background?: string
  bokeh?: boolean
  speed?: number
}

export function BubbleRise({
  count = 30, color, background, bokeh = false, speed = 40,
  className, style, children, ...props
}: BubbleRiseProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const bubbles = useRef<Bubble[]>([])
  const motionSafe = useMotionSafe()
  const visible = useOnScreen(host, { pauseWhenHidden: true })
  const sizeRef = useRef({ w: 0, h: 0 })
  const dprRef = useRef(1)

  useEffect(() => {
    const cvs = canvas.current
    if (!cvs) return
    const init = () => {
      const { width, height } = cvs.getBoundingClientRect()
      dprRef.current = Math.min(window.devicePixelRatio || 1, 2)
      cvs.width = width * dprRef.current; cvs.height = height * dprRef.current
      const ctx = cvs.getContext('2d')
      if (ctx) ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0)
      sizeRef.current = { w: width, h: height }
      const n = Math.max(5, Math.min(120, count))
      bubbles.current = Array.from({ length: n }, (_, i) => ({
        x: hsh(i * 5) * width, y: hsh(i * 5 + 1) * height,
        r: bokeh ? 20 + hsh(i * 5 + 2) * 60 : 5 + hsh(i * 5 + 2) * 20,
        vy: speed * (0.4 + hsh(i * 5 + 3) * 0.8),
        vx: (hsh(i * 5 + 4) - 0.5) * 15,
        phase: hsh(i * 5 + 5) * Math.PI * 2,
        opacity: bokeh ? 0.04 + hsh(i * 5 + 6) * 0.08 : 0.5 + hsh(i * 5 + 6) * 0.4,
      }))
    }
    init()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(init)
    ro.observe(cvs)
    return () => ro.disconnect()
  }, [count, speed, bokeh])

  useRafLoop((time, delta) => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    const { w: width, h: height } = sizeRef.current
    ctx.clearRect(0, 0, width, height)

    const dark = document.documentElement.classList.contains('dark')
    const drawColor = color || (dark ? '#7dd3fc' : '#0ea5e9')
    // Without movement the same picture is drawn, standing still.
    const dt = motionSafe ? delta / 1000 : 0; const t = time / 1000

    for (const b of bubbles.current) {
      b.x += b.vx * dt + (motionSafe ? Math.sin(t + b.phase) * 0.3 : 0)
      b.y -= b.vy * dt
      if (b.y + b.r < 0) b.y = height + b.r
      if (b.x > width + b.r) b.x = -b.r
      if (b.x < -b.r) b.x = width + b.r

      ctx.save()
      ctx.globalAlpha = b.opacity

      if (bokeh) {
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r)
        grad.addColorStop(0, drawColor); grad.addColorStop(1, 'transparent')
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fillStyle = grad; ctx.fill()
      } else {
        // Clean ring with highlight
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.strokeStyle = drawColor; ctx.lineWidth = 1.5; ctx.stroke()
        // Specular glint
        ctx.globalAlpha = b.opacity * 0.7
        ctx.beginPath(); ctx.arc(b.x - b.r * 0.28, b.y - b.r * 0.32, b.r * 0.18, 0, Math.PI * 2)
        ctx.fillStyle = drawColor; ctx.fill()
      }
      ctx.restore()
    }
  }, visible)

  return (
    <div {...props} ref={host}
      style={{ ...(background && { background }), ...style }}
      className={cn('relative isolate overflow-hidden bg-sky-50 dark:bg-slate-900', className)}
    >
      <canvas ref={canvas} aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -z-10" />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
