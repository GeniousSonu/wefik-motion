'use client'

import { useEffect, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

export type PixelCursorProps = React.ComponentProps<'div'> & {
  cellSize?: number
  color?: string
  background?: string
  fadeMs?: number
}

export function PixelCursor({
  cellSize = 20, color, background, fadeMs = 600,
  className, style, children, ...props
}: PixelCursorProps) {
  const fine = useFinePointer()
  const motionSafe = useMotionSafe()
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const visible = useOnScreen(host, { pauseWhenHidden: true })
  const lit = useRef<Map<string, number>>(new Map())
  const sizeRef = useRef({ w: 0, h: 0 })
  const dprRef = useRef(1)
  const colorRef = useRef('')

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
    const init = () => {
      const { width, height } = cvs.getBoundingClientRect()
      dprRef.current = Math.min(window.devicePixelRatio || 1, 2)
      cvs.width = width * dprRef.current; cvs.height = height * dprRef.current
      const ctx = cvs.getContext('2d')
      if (ctx) ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0)
      sizeRef.current = { w: width, h: height }
      lit.current.clear()
    }
    init()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(init)
    ro.observe(cvs)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = host.current
    if (!el) return
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const col = Math.floor((e.clientX - box.left) / cellSize)
      const row = Math.floor((e.clientY - box.top) / cellSize)
      lit.current.set(`${col},${row}`, performance.now())
    }
    el.addEventListener('pointermove', onMove, { passive: true })
    return () => el.removeEventListener('pointermove', onMove)
  }, [cellSize])

  useRafLoop(() => {
    const cvs = canvas.current
    if (!cvs || !motionSafe) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    const { w, h } = sizeRef.current
    ctx.clearRect(0, 0, w, h)
    const now = performance.now()
    const drawColor = color || colorRef.current || '#22c55e'
    for (const [key, ts] of lit.current) {
      const age = now - ts
      if (age > fadeMs) { lit.current.delete(key); continue }
      const alpha = 1 - age / fadeMs
      const [col, row] = key.split(',').map(Number)
      ctx.globalAlpha = alpha
      ctx.fillStyle = drawColor
      ctx.fillRect(col * cellSize + 1, row * cellSize + 1, cellSize - 2, cellSize - 2)
    }
    ctx.globalAlpha = 1
  }, visible)

  return (
    <div {...props} ref={host}
      style={{ cursor: fine ? 'crosshair' : undefined, touchAction: 'pan-y', ...(background && { background }), ...style }}
      className={cn('relative isolate overflow-hidden bg-white dark:bg-neutral-950', className)}
    >
      <canvas ref={canvas} aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -z-10 text-emerald-500 dark:text-emerald-400" />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
