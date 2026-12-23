'use client'

import { useEffect, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { onFrame } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type TrailCursorMode = 'dots' | 'ribbon'

export type TrailCursorProps = React.ComponentProps<'div'> & {
  /** Visual style of the trail. */
  mode?: TrailCursorMode
  /** Dot/ribbon colour. */
  color?: string
  /** Number of trail segments. */
  length?: number
  /** Spring stiffness, from 0 (loose) to 1 (tight). */
  stiffness?: number
  /** Dot radius in pixels (dots mode). */
  size?: number
}

const MAX = 60

export function TrailCursor({
  mode = 'dots',
  color,
  length = 24,
  stiffness = 0.18,
  size = 6,
  className,
  style,
  children,
  ...props
}: TrailCursorProps) {
  const fine = useFinePointer()
  const motionSafe = useMotionSafe()
  const host = useRef<HTMLDivElement>(null)
  const wake = useRef(() => {})
  const target = useRef({ x: -200, y: -200 })
  const trail = useRef<{ x: number; y: number }[]>(
    Array.from({ length: MAX }, () => ({ x: -200, y: -200 }))
  )
  const dots = useRef<HTMLElement[]>([])
  const canvas = useRef<HTMLCanvasElement>(null)

  const resolvedLen = Math.max(2, Math.min(MAX, length))
  const resolvedColor = color || 'currentColor'

  // Pointer tracking
  useEffect(() => {
    if (!motionSafe) return
    const el = host.current
    if (!el) return

    const at = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      return { x: e.clientX - box.left, y: e.clientY - box.top }
    }
    // It starts where the pointer comes in, and does not fly over from the corner.
    const onEnter = (e: PointerEvent) => {
      target.current = at(e)
      trail.current.forEach((point) => Object.assign(point, target.current))
      wake.current()
    }
    const onMove = (e: PointerEvent) => {
      target.current = at(e)
      wake.current()
    }
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
    }
  }, [motionSafe])

  // Ribbon mode: canvas
  useEffect(() => {
    if (mode !== 'ribbon' || !motionSafe) return
    const cvs = canvas.current
    if (!cvs) return

    const resize = () => {
      const { width, height } = cvs.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cvs.width = width * dpr
      cvs.height = height * dpr
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(cvs)
    return () => ro.disconnect()
  }, [mode, motionSafe])

  // Animation loop
  useEffect(() => {
    if (!motionSafe) return
    let stop: (() => void) | null = null

    const loop = (delta: number) => {
      // The same pace on every screen, whatever its refresh rate.
      const pull = 1 - Math.pow(1 - stiffness, delta * 60)
      // Spring-lerp head toward pointer
      const head = trail.current[0]
      head.x += (target.current.x - head.x) * pull
      head.y += (target.current.y - head.y) * pull

      // Propagate spring through chain
      for (let i = 1; i < resolvedLen; i++) {
        const prev = trail.current[i - 1]
        const cur = trail.current[i]
        cur.x += (prev.x - cur.x) * pull
        cur.y += (prev.y - cur.y) * pull
      }

      if (mode === 'dots') {
        for (let i = 0; i < resolvedLen; i++) {
          const el = dots.current[i] as HTMLElement | undefined
          if (!el) continue
          const p = i / resolvedLen
          const r = size * (1 - p * 0.75)
          const a = 1 - p
          el.style.transform = `translate(${trail.current[i].x - r}px, ${trail.current[i].y - r}px)`
          el.style.width = `${r * 2}px`
          el.style.height = `${r * 2}px`
          el.style.opacity = String(a)
        }
      } else {
        const cvs = canvas.current
        if (cvs) {
          const ctx = cvs.getContext('2d')
          if (ctx) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            const { width, height } = cvs.getBoundingClientRect()
            ctx.clearRect(0, 0, width * dpr, height * dpr)
            ctx.save()
            ctx.scale(dpr, dpr)
            ctx.beginPath()
            for (let i = 0; i < resolvedLen; i++) {
              const p = trail.current[i]
              if (i === 0) ctx.moveTo(p.x, p.y)
              else ctx.lineTo(p.x, p.y)
            }
            ctx.strokeStyle = resolvedColor
            ctx.lineWidth = size
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'
            const grad = ctx.createLinearGradient(
              trail.current[0].x, trail.current[0].y,
              trail.current[resolvedLen - 1].x, trail.current[resolvedLen - 1].y
            )
            grad.addColorStop(0, resolvedColor)
            grad.addColorStop(1, 'transparent')
            ctx.strokeStyle = grad
            ctx.stroke()
            ctx.restore()
          }
        }
      }

      const tail = trail.current[resolvedLen - 1]
      if (Math.hypot(tail.x - target.current.x, tail.y - target.current.y) < 0.3) {
        stop?.()
        stop = null
      }
    }

    wake.current = () => void (stop ??= onFrame(loop))
    return () => {
      stop?.()
      wake.current = () => {}
    }
  }, [motionSafe, mode, resolvedLen, stiffness, size, resolvedColor])

  return (
    <div
      {...props}
      ref={host}
      style={{ cursor: fine && motionSafe ? 'none' : undefined, touchAction: 'pan-y', ...style }}
      className={cn('relative overflow-hidden', className)}
    >
      <style href="wefik-trail-cursor" precedence="default">{`
.wefik-trail-dot {
  position: absolute;
  top: 0; left: 0;
  border-radius: 50%;
  pointer-events: none;
  will-change: transform, opacity;
  transform: translate(-400px, -400px);
}
`}</style>
      {mode === 'dots' && motionSafe && (
        <>
          {Array.from({ length: resolvedLen }, (_, i) => (
            <span
              key={i}
              className="wefik-trail-dot"
              ref={(el) => { if (el) dots.current[i] = el }}
              style={{ background: resolvedColor }}
            />
          ))}
        </>
      )}
      {mode === 'ribbon' && motionSafe && (
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}
      {children}
    </div>
  )
}
