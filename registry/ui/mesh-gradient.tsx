'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type MeshGradientProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Colours of the soft blobs. Each blob takes the next colour in turn. */
  colors?: string[]
  /** Colour behind the blobs. */
  background?: string
  /** How many blobs, from 2 to 8. */
  blobs?: number
  /** Size of a blob, as a fraction of the longer side. */
  size?: number
  /** How fast the blobs drift. 0 holds them still. */
  speed?: number
  /** How softly the colours blend, from 0 to 1. Higher is smoother. */
  softness?: number
  /** Strength of the fine grain over the top, from 0 to 1. */
  grain?: number
  /** Brightness of the blobs, from 0 to 1. */
  opacity?: number
  /** Let one blob drift toward the pointer. */
  follow?: boolean
  /** Blend the blobs with a screen effect, for dark backgrounds. Off gives plain layering, better on pale ones. */
  glow?: boolean
}

const DEFAULT_COLORS = ['#6366f1', '#ec4899', '#22d3ee', '#f59e0b']

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)

const rgb = (hex: string): [number, number, number] => {
  let h = (hex || '').trim().replace('#', '')
  if (h.length === 3) h = h.replace(/./g, '$&$&')
  const n = parseInt(h.slice(0, 6), 16)
  return h.length < 6 || Number.isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function MeshGradient({
  colors,
  background = '#0b0b14',
  blobs = 5,
  size = 0.7,
  speed = 0.25,
  softness = 0.8,
  grain = 0.12,
  opacity = 0.85,
  follow = true,
  glow = true,
  className,
  style,
  children,
  ...props
}: MeshGradientProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const grainRef = useRef<HTMLDivElement>(null)
  const hasGrain = grain > 0
  const palette = colors && colors.length > 0 ? colors : DEFAULT_COLORS
  const paletteKey = palette.join('|')
  const settings = { blobs, size, speed, softness, opacity, follow, glow }
  const live = useRef(settings)

  useEffect(() => {
    live.current = settings
  })

  // A small tile of random grey dots, drawn once and repeated over the picture.
  useEffect(() => {
    const tile = document.createElement('canvas')
    tile.width = 128
    tile.height = 128
    const c = tile.getContext('2d')
    if (!c) return
    const img = c.createImageData(128, 128)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    c.putImageData(img, 0, 0)
    if (grainRef.current) grainRef.current.style.backgroundImage = `url(${tile.toDataURL()})`
  }, [hasGrain])

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!root || !canvas || !ctx) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const inks = paletteKey.split('|').map(rgb)
    const seeds = Array.from({ length: 8 }, (_, i) => ({
      px: 1.3 + i * 0.37,
      py: 0.9 + i * 0.29,
      ox: i * 2.399,
      oy: i * 1.713,
      ax: 0.28 + (i % 3) * 0.06,
      ay: 0.26 + ((i + 1) % 3) * 0.06,
    }))
    const pointer = { x: 0.5, y: 0.5, on: false }
    const pull = { x: 0.5, y: 0.5, mix: 0 }
    let W = 1
    let H = 1
    let raf = 0
    let last = 0
    let visible = true
    let t = 0

    const draw = (dt: number) => {
      const s = live.current
      t += dt * s.speed
      pull.mix += ((pointer.on && s.follow ? 1 : 0) - pull.mix) * (1 - Math.exp(-dt / 0.4))
      pull.x += (pointer.x - pull.x) * (1 - Math.exp(-dt / 0.3))
      pull.y += (pointer.y - pull.y) * (1 - Math.exp(-dt / 0.3))
      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = s.glow ? 'screen' : 'source-over'
      const count = Math.round(clamp(s.blobs, 2, 8))
      const long = Math.max(W, H)
      const edge = clamp(1 - s.softness, 0, 0.9)
      for (let i = 0; i < count; i++) {
        const b = seeds[i]
        let x = 0.5 + b.ax * Math.sin(t * b.px + b.ox) + 0.12 * Math.sin(t * b.px * 2.3 + b.oy)
        let y = 0.5 + b.ay * Math.cos(t * b.py + b.oy) + 0.12 * Math.cos(t * b.py * 1.9 + b.ox)
        if (i === 0) {
          x += (pull.x - x) * pull.mix * 0.8
          y += (pull.y - y) * pull.mix * 0.8
        }
        const [r, g, bl] = inks[i % inks.length]
        const radius = long * s.size * (0.75 + 0.25 * Math.sin(t * 0.9 + i * 1.7))
        const gradient = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, radius)
        gradient.addColorStop(0, `rgba(${r},${g},${bl},${s.opacity})`)
        gradient.addColorStop(edge, `rgba(${r},${g},${bl},${s.opacity * 0.85})`)
        gradient.addColorStop(1, `rgba(${r},${g},${bl},0)`)
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, W, H)
      }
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
      // The blobs are blurry by nature, so a small canvas stretched to fit looks the same and costs far less.
      const w = Math.max(1, root.clientWidth)
      const h = Math.max(1, root.clientHeight)
      const k = Math.min(1, 480 / Math.max(w, h))
      W = Math.max(2, Math.round(w * k))
      H = Math.max(2, Math.round(h * k))
      canvas.width = W
      canvas.height = H
      if (reduce) draw(0)
      else wake()
    }
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      pointer.x = (e.clientX - r.left) / r.width
      pointer.y = (e.clientY - r.top) / r.height
      pointer.on = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= 1 && pointer.y <= 1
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
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 block h-full w-full" />
      {hasGrain && (
        <div
          ref={grainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 mix-blend-overlay"
          style={{ backgroundSize: '128px 128px', opacity: clamp(grain, 0, 1) }}
        />
      )}
      {children}
    </div>
  )
}
