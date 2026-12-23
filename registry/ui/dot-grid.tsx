'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

export type DotGridProps = React.ComponentProps<'div'> & {
  density?: number
  radius?: number
  reach?: number
  swell?: number
  lean?: boolean
  color?: string
  background?: string
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function DotGrid({
  density = 5, radius = 2.5, reach = 120, swell = 2.4, lean = true,
  color, background, className, style, children, ...props
}: DotGridProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ptr = useRef({ x: -9999, y: -9999 })
  const motionSafe = useMotionSafe()
  const visible = useOnScreen(host, { pauseWhenHidden: true })
  const grid = useRef<{ cx: number; cy: number; ox: number; oy: number }[]>([])
  const colorRef = useRef('')
  const sizeRef = useRef({ w: 0, h: 0 })
  const dprRef = useRef(1)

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
    const resize = () => {
      const { width, height } = cvs.getBoundingClientRect()
      dprRef.current = Math.min(window.devicePixelRatio || 1, 2)
      cvs.width = width * dprRef.current
      cvs.height = height * dprRef.current
      ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0)
      sizeRef.current = { w: width, h: height }
      const cols = Math.ceil((width / 100) * density) + 1
      const rows = Math.ceil((height / 100) * density) + 1
      const spacingX = width / (cols - 1 || 1)
      const spacingY = height / (rows - 1 || 1)
      grid.current = []
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++)
          grid.current.push({ cx: c * spacingX, cy: r * spacingY, ox: 0, oy: 0 })
    }
    resize()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(resize)
    ro.observe(cvs)
    return () => ro.disconnect()
  }, [density])

  useRafLoop(() => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    const { w: width, h: height } = sizeRef.current
    ctx.clearRect(0, 0, width, height)
    const mx = ptr.current.x
    const my = ptr.current.y
    const hasPointer = mx > -999
    const drawColor = color || colorRef.current || 'rgba(0,0,0,0.3)'
    for (const dot of grid.current) {
      let r = radius; let dx = 0; let dy = 0
      if (hasPointer && motionSafe) {
        const distX = mx - dot.cx; const distY = my - dot.cy
        const dist = Math.sqrt(distX * distX + distY * distY)
        if (dist < reach) {
          const t = 1 - dist / reach; const ease = t * t * (3 - 2 * t)
          r = lerp(radius, radius * swell, ease)
          if (lean) { dx = (distX / (dist || 1)) * ease * radius * 1.6; dy = (distY / (dist || 1)) * ease * radius * 1.6 }
        }
      }
      dot.ox = lerp(dot.ox, dx, 0.14); dot.oy = lerp(dot.oy, dy, 0.14)
      ctx.beginPath()
      ctx.arc(dot.cx + dot.ox, dot.cy + dot.oy, r, 0, Math.PI * 2)
      ctx.fillStyle = drawColor
      ctx.fill()
    }
  }, visible)

  return (
    <div
      {...props}
      ref={host}
      style={{ ...(background && { background }), touchAction: 'pan-y', ...style }}
      className={cn('relative isolate overflow-hidden bg-white dark:bg-neutral-950', className)}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        ptr.current = { x: e.clientX - box.left, y: e.clientY - box.top }
        props.onPointerMove?.(e)
      }}
      onPointerLeave={(e) => { ptr.current = { x: -9999, y: -9999 }; props.onPointerLeave?.(e) }}
    >
      <canvas ref={canvas} aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -z-10 text-neutral-700/40 dark:text-white/35" />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
