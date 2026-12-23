'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

export type HexCellsProps = React.ComponentProps<'div'> & {
  size?: number
  glowColor?: string
  lineColor?: string
  background?: string
  reach?: number
  decay?: number
}

type Hex = { cx: number; cy: number; brightness: number }

export function HexCells({
  size = 48, glowColor, lineColor, background, reach = 140, decay = 800,
  className, style, children, ...props
}: HexCellsProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ptr = useRef({ x: -9999, y: -9999 })
  const hexes = useRef<Hex[]>([])
  const motionSafe = useMotionSafe()
  const visible = useOnScreen(host, { pauseWhenHidden: true })
  const sizeRef = useRef({ w: 0, h: 0 })
  const dprRef = useRef(1)

  useEffect(() => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return

    const build = () => {
      const { width, height } = cvs.getBoundingClientRect()
      dprRef.current = Math.min(window.devicePixelRatio || 1, 2)
      cvs.width = width * dprRef.current; cvs.height = height * dprRef.current
      ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0)
      sizeRef.current = { w: width, h: height }
      // Pointy-top hexagon: R = size/2 (circumradius), h spacing = R*sqrt(3)
      const R = size / 2
      const hSpacing = R * Math.sqrt(3)
      const vSpacing = R * 1.5
      const cols = Math.ceil(width / hSpacing) + 2
      const rows = Math.ceil(height / vSpacing) + 2
      hexes.current = []
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          // Every second row moves over by half a cell, so the cells lock together.
          const offset = r % 2 ? hSpacing / 2 : 0
          hexes.current.push({
            cx: c * hSpacing - hSpacing / 2 + offset,
            cy: r * vSpacing,
            brightness: 0,
          })
        }
      }
    }

    build()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(build)
    ro.observe(cvs)
    return () => ro.disconnect()
  }, [size])

  useRafLoop((_, delta) => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    const { w: width, h: height } = sizeRef.current
    ctx.clearRect(0, 0, width, height)

    const mx = ptr.current.x; const my = ptr.current.y
    const hasPointer = mx > -999 && motionSafe
    const fade = Math.pow(0.5, delta / decay)
    const R = size / 2
    const dark = document.documentElement.classList.contains('dark')
    const resolvedGlow = glowColor || (dark ? '#22d3ee' : '#0ea5e9')
    const resolvedLine = lineColor || (dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)')

    for (const hex of hexes.current) {
      if (hasPointer) {
        const dx = mx - hex.cx; const dy = my - hex.cy
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < reach) {
          const t = 1 - dist / reach
          hex.brightness = Math.max(hex.brightness, t * t)
        }
      }
      hex.brightness *= fade

      // Pointy-top hexagon vertices: angle = 30 + 60*i
      ctx.beginPath()
      for (let p = 0; p < 6; p++) {
        const angle = (Math.PI / 180) * (30 + 60 * p)
        const px = hex.cx + (R - 0.5) * Math.cos(angle)
        const py = hex.cy + (R - 0.5) * Math.sin(angle)
        if (p) ctx.lineTo(px, py)
        else ctx.moveTo(px, py)
      }
      ctx.closePath()

      if (hex.brightness > 0.01) {
        ctx.fillStyle = resolvedGlow
        ctx.globalAlpha = hex.brightness * 0.55
        ctx.fill(); ctx.globalAlpha = 1
      }
      ctx.strokeStyle = resolvedLine; ctx.lineWidth = 1; ctx.stroke()
    }
  }, visible)

  return (
    <div {...props} ref={host}
      style={{ ...(background && { background }), touchAction: 'pan-y', ...style }}
      className={cn('relative isolate overflow-hidden bg-white dark:bg-slate-950', className)}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        ptr.current = { x: e.clientX - box.left, y: e.clientY - box.top }
        props.onPointerMove?.(e)
      }}
      onPointerLeave={(e) => { ptr.current = { x: -9999, y: -9999 }; props.onPointerLeave?.(e) }}
    >
      <canvas ref={canvas} aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -z-10" />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
