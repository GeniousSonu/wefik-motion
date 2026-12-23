'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

const hash = (n: number) => { const x = Math.sin(n + 1) * 43758.5453; return x - Math.floor(x) }

type Star = { x: number; y: number; z: number; px: number; py: number; size: number }

export type StarFieldProps = React.ComponentProps<'div'> & {
  /** Number of stars. */
  count?: number
  /** Star colour. */
  color?: string
  /** Background colour. */
  background?: string
  /** Enable warp-speed effect on hover. */
  warpOnHover?: boolean
  /** Always use warp speed. */
  warp?: boolean
  /** Base movement speed. */
  speed?: number
}

export function StarField({
  count = 200,
  color,
  background,
  warpOnHover = true,
  warp = false,
  speed = 1,
  className,
  style,
  children,
  ...props
}: StarFieldProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const hovered = useRef(false)
  const stars = useRef<Star[]>([])
  const motionSafe = useMotionSafe()
  const visible = useOnScreen(host, { pauseWhenHidden: true })
  const colorRef = useRef('')
  const sizeRef = useRef({ w: 0, h: 0 })
  const dprRef = useRef(1)

  // Theme-aware color: read computed CSS color from canvas element
  useEffect(() => {
    const cvs = canvas.current
    if (!cvs) return
    const update = () => { colorRef.current = getComputedStyle(cvs).color }
    update()
    const obs = new MutationObserver(update)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return

    const init = () => {
      const { width, height } = cvs.getBoundingClientRect()
      dprRef.current = Math.min(window.devicePixelRatio || 1, 2)
      cvs.width = width * dprRef.current
      cvs.height = height * dprRef.current
      ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0)
      sizeRef.current = { w: width, h: height }
      const n = Math.max(20, Math.min(600, count))
      stars.current = Array.from({ length: n }, (_, i) => {
        const z = hash(i * 3 + 7) * 400 + 10
        return {
          x: (hash(i * 3) - 0.5) * width,
          y: (hash(i * 3 + 1) - 0.5) * height,
          z,
          px: 0,
          py: 0,
          size: hash(i * 3 + 2) * 1.6 + 0.9,
        }
      })
    }

    init()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(init)
    ro.observe(cvs)
    return () => ro.disconnect()
  }, [count])

  useRafLoop((_, delta) => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    const { w: width, h: height } = sizeRef.current

    const isWarp = warp || (warpOnHover && hovered.current)
    const spd = (motionSafe ? (isWarp ? speed * 6 : speed * 0.5) : 0) * (delta / 16)
    const drawColor = color || colorRef.current || '#fff'
    const drawBg = background || (document.documentElement.classList.contains('dark') ? '#02030a' : '#0f172a')

    ctx.fillStyle = drawBg
    ctx.fillRect(0, 0, width, height)

    for (const s of stars.current) {
      s.z -= spd * 1.5
      // Gone past the edge or past the eye: it starts again far away.
      if (s.z <= 5 || Math.abs((s.x / s.z) * 400) > width / 2 + 40 || Math.abs((s.y / s.z) * 400) > height / 2 + 40) {
        s.x = (Math.random() - 0.5) * width
        s.y = (Math.random() - 0.5) * height
        s.z = 300 + Math.random() * 100
        s.px = 0
        s.py = 0
      }

      const cx = width / 2
      const cy = height / 2
      const sx = (s.x / s.z) * 400 + cx
      const sy = (s.y / s.z) * 400 + cy

      if (s.px === 0) { s.px = sx; s.py = sy }

      const r = s.size * (1 - s.z / 410)
      const alpha = Math.min(1, 0.15 + (1 - s.z / 410) * 1.5)

      if (isWarp && motionSafe) {
        ctx.beginPath()
        ctx.moveTo(s.px, s.py)
        ctx.lineTo(sx, sy)
        ctx.strokeStyle = drawColor
        ctx.globalAlpha = alpha * 0.6
        ctx.lineWidth = r
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.arc(sx, sy, Math.max(0.5, r), 0, Math.PI * 2)
        ctx.fillStyle = drawColor
        ctx.globalAlpha = alpha
        ctx.fill()
      }
      ctx.globalAlpha = 1
      s.px = sx
      s.py = sy
    }
  }, visible)

  return (
    <div
      {...props}
      ref={host}
      style={{ ...(background && { background }), ...style }}
      className={cn('relative isolate overflow-hidden bg-slate-950', className)}
      onPointerEnter={(e) => { hovered.current = true; props.onPointerEnter?.(e) }}
      onPointerLeave={(e) => { hovered.current = false; props.onPointerLeave?.(e) }}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -z-10 text-neutral-100"
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
