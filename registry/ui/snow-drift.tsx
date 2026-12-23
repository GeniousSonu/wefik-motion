'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

export type SnowDriftVariant = 'snow' | 'petals' | 'leaves'

export type SnowDriftProps = React.ComponentProps<'div'> & {
  variant?: SnowDriftVariant
  count?: number
  color?: string
  background?: string
  wind?: number
  speed?: number
}

const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
type Particle = { x: number; y: number; r: number; vx: number; vy: number; angle: number; spin: number; opacity: number }

export function SnowDrift({
  variant = 'snow', count = 60, color, background, wind = 1, speed = 50,
  className, style, children, ...props
}: SnowDriftProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ptr = useRef({ x: 0, y: 0, px: 0, py: 0 })
  const particles = useRef<Particle[]>([])
  const motionSafe = useMotionSafe()
  const visible = useOnScreen(host, { pauseWhenHidden: true })
  const sizeRef = useRef({ w: 0, h: 0 })
  const dprRef = useRef(1)

  useEffect(() => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    const init = () => {
      const { width, height } = cvs.getBoundingClientRect()
      dprRef.current = Math.min(window.devicePixelRatio || 1, 2)
      cvs.width = width * dprRef.current; cvs.height = height * dprRef.current
      ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0)
      sizeRef.current = { w: width, h: height }
      const n = Math.max(5, Math.min(200, count))
      particles.current = Array.from({ length: n }, (_, i) => ({
        x: hsh(i * 3) * width, y: hsh(i * 3 + 1) * height,
        r: variant === 'snow' ? 2 + hsh(i * 3 + 2) * 4 : 4 + hsh(i * 3 + 2) * 8,
        vx: (hsh(i * 3 + 3) - 0.5) * 20,
        vy: speed * (0.5 + hsh(i * 3 + 4) * 0.8),
        angle: hsh(i * 3 + 5) * Math.PI * 2,
        spin: (hsh(i * 3 + 6) - 0.5) * 2,
        opacity: 0.4 + hsh(i * 3 + 7) * 0.5,
      }))
    }
    init()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(init)
    ro.observe(cvs)
    return () => ro.disconnect()
  }, [count, speed, variant])

  useRafLoop((_, delta) => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    const { w: width, h: height } = sizeRef.current
    ctx.clearRect(0, 0, width, height)

    const pvx = (ptr.current.x - ptr.current.px) * 0.1
    const pvy = (ptr.current.y - ptr.current.py) * 0.05
    ptr.current.px = ptr.current.x; ptr.current.py = ptr.current.y

    const dark = document.documentElement.classList.contains('dark')
    const drawColor = color || (variant === 'snow'
      ? (dark ? 'rgba(255,255,255,0.8)' : 'rgba(180,200,240,0.7)')
      : variant === 'petals' ? (dark ? '#fda4af' : '#f9a8d4')
      : (dark ? '#86efac' : '#4ade80'))
    // Without movement the same picture is drawn, standing still.
    const dt = motionSafe ? delta / 1000 : 0

    for (const p of particles.current) {
      p.vx += pvx * wind * 0.5
      p.vy += pvy * wind * 0.3
      p.vx *= 0.98; p.vy = Math.max(speed * 0.4, p.vy * 0.98)
      p.x += p.vx * dt; p.y += p.vy * dt; p.angle += p.spin * dt
      if (p.y > height + p.r) p.y = -p.r
      if (p.x > width + p.r) p.x = -p.r
      if (p.x < -p.r) p.x = width + p.r
      ctx.save(); ctx.globalAlpha = p.opacity; ctx.translate(p.x, p.y)
      if (variant === 'snow') {
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2)
        ctx.fillStyle = drawColor; ctx.fill()
      } else {
        ctx.rotate(p.angle)
        if (variant === 'petals') {
          ctx.beginPath(); ctx.ellipse(0, -p.r * 0.5, p.r * 0.4, p.r * 0.8, 0, 0, Math.PI * 2)
          ctx.fillStyle = drawColor; ctx.fill()
        } else {
          ctx.beginPath(); ctx.ellipse(0, 0, p.r * 0.4, p.r * 1.2, 0, 0, Math.PI * 2)
          ctx.fillStyle = drawColor; ctx.fill()
        }
      }
      ctx.restore()
    }
  }, visible)

  return (
    <div {...props} ref={host}
      style={{ ...(background && { background }), touchAction: 'pan-y', ...style }}
      className={cn('relative isolate overflow-hidden bg-sky-50 dark:bg-slate-900', className)}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        ptr.current.x = e.clientX - box.left
        ptr.current.y = e.clientY - box.top
        props.onPointerMove?.(e)
      }}
    >
      <canvas ref={canvas} aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -z-10" />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
