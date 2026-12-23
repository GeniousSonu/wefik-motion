'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

type Drop = { x: number; y: number; speed: number; length: number; opacity: number; splashAge: number; splashR: number }

export type RainGlassProps = React.ComponentProps<'div'> & {
  rate?: number
  color?: string
  background?: string
  angle?: number
  length?: number
}

export function RainGlass({
  rate = 40, color, background, angle = 10, length = 18,
  className, style, children, ...props
}: RainGlassProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drops = useRef<Drop[]>([])
  const lastSpawn = useRef(0)
  const seed = useRef(0)
  const motionSafe = useMotionSafe()
  const visible = useOnScreen(host, { pauseWhenHidden: true })
  const sizeRef = useRef({ w: 0, h: 0 })
  const dprRef = useRef(1)

  useEffect(() => {
    const cvs = canvas.current
    if (!cvs) return
    const resize = () => {
      const { width, height } = cvs.getBoundingClientRect()
      dprRef.current = Math.min(window.devicePixelRatio || 1, 2)
      cvs.width = width * dprRef.current
      cvs.height = height * dprRef.current
      const ctx = cvs.getContext('2d')
      if (ctx) ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0)
      sizeRef.current = { w: width, h: height }
      drops.current = []
    }
    resize()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(resize)
    ro.observe(cvs)
    return () => ro.disconnect()
  }, [])

  useRafLoop((_, delta) => {
    const cvs = canvas.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    const { w: width, h: height } = sizeRef.current

    if (!motionSafe) { ctx.clearRect(0, 0, width, height); return }

    const drawBg = background || (document.documentElement.classList.contains('dark') ? 'rgba(0,0,0,0.25)' : 'rgba(200,220,255,0.25)')
    ctx.fillStyle = drawBg
    ctx.globalAlpha = 0.18
    ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = 1

    const drawColor = color || (document.documentElement.classList.contains('dark') ? 'rgba(180,220,255,0.6)' : 'rgba(100,150,220,0.6)')
    const rad = (angle * Math.PI) / 180; const dx = Math.sin(rad); const dy = Math.cos(rad)
    const spawnInterval = 1000 / rate

    lastSpawn.current += delta
    while (lastSpawn.current >= spawnInterval) {
      lastSpawn.current -= spawnInterval
      const i = seed.current++
      drops.current.push({
        x: hash(i) * (width + 60) - 30, y: -20,
        speed: 300 + hash(i + 1) * 200,
        length: length * (0.7 + hash(i + 2) * 0.6),
        opacity: 0.4 + hash(i + 3) * 0.5,
        splashAge: -1, splashR: 0,
      })
    }

    ctx.strokeStyle = drawColor; ctx.lineWidth = 1

    drops.current = drops.current.filter((d) => {
      d.y += d.speed * delta / 1000; d.x += dx * d.speed * delta / 1000 * 0.3
      if (d.y > height + 20) {
        if (d.splashAge < 0) { d.splashAge = 0; d.y = height - 2 }
        else return false
      }
      if (d.splashAge >= 0) {
        d.splashAge += delta; d.splashR = d.splashAge * 0.04
        const alpha = Math.max(0, 1 - d.splashAge / 300)
        ctx.beginPath(); ctx.arc(d.x, height - 2, d.splashR, 0, Math.PI * 2)
        ctx.strokeStyle = drawColor; ctx.globalAlpha = alpha * 0.5; ctx.stroke(); ctx.globalAlpha = 1
        return d.splashAge < 300
      }
      ctx.globalAlpha = d.opacity
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - dx * d.length * 0.3, d.y - dy * d.length); ctx.stroke()
      ctx.globalAlpha = 1
      return true
    })
  }, visible)

  return (
    <div {...props} ref={host}
      style={{ ...(background && { background }), ...style }}
      className={cn('relative isolate overflow-hidden bg-slate-900 dark:bg-slate-950', className)}
    >
      <canvas ref={canvas} aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -z-10" />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
