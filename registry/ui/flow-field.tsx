'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type FlowFieldType = 'curl' | 'angle' | 'spiral' | 'waves'
export type FlowFieldColorBy = 'direction' | 'speed' | 'position'
export type FlowFieldPointer = 'swirl' | 'repel' | 'attract' | 'none'

export type FlowFieldProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Colours of the trails. Any hex values; the particles are shared out between them. */
  colors?: string[]
  /** Colour behind the trails. */
  background?: string
  /** The shape of the flow: swirling curls, smooth drifting angles, a spiral round the middle, or horizontal rivers. */
  field?: FlowFieldType
  /** What decides a particle's colour. */
  colorBy?: FlowFieldColorBy
  /** How many particles, as a multiple of the default for the size of the picture. */
  density?: number
  /** How fast the particles travel. */
  speed?: number
  /** Size of the features in the flow. Higher gives smaller, tighter curls. */
  scale?: number
  /** How irregular the flow is. */
  turbulence?: number
  /** How quickly the flow itself slowly changes shape. 0 freezes it. */
  evolve?: number
  /** How long the trails are, from 0 to 1. */
  trail?: number
  /** Thickness of a trail in pixels. */
  lineWidth?: number
  /** Brightness of the trails, from 0 to 1. */
  opacity?: number
  /** Add a soft glow around the trails. */
  glow?: boolean
  /** Draw dark trails with normal blending, for a pale background. */
  lightMode?: boolean
  /** What the pointer does to the particles near it. */
  pointer?: FlowFieldPointer
  /** How far the pointer reaches, as a percent of the shorter side. */
  pointerRadius?: number
  /** How strongly the pointer pushes the particles. */
  pointerStrength?: number
  /** Send a burst outward when you click. */
  clickBurst?: boolean
}

const MAX = 7000
const TAU = Math.PI * 2

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const hash = (x: number, y: number, z: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1103515245)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}
const fade = (t: number) => t * t * (3 - 2 * t)

// Smooth value noise in three dimensions, from 0 to 1. The third is time.
const noise3 = (x: number, y: number, z: number) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const u = fade(x - xi)
  const v = fade(y - yi)
  const w = fade(z - zi)
  const a = lerp(lerp(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), lerp(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v)
  const b = lerp(lerp(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), lerp(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v)
  return lerp(a, b, w)
}

const rgb = (hex: string) => {
  let h = (hex || '').trim().replace('#', '')
  if (h.length === 3) h = h.replace(/./g, '$&$&')
  const n = parseInt(h.slice(0, 6), 16)
  return h.length < 6 || Number.isNaN(n) ? 'rgb(255,255,255)' : `rgb(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255})`
}

const DEFAULT_COLORS = ['#7c5cff', '#22d3ee', '#34d399', '#f472b6']

export function FlowField({
  colors,
  background = '#07060d',
  field = 'curl',
  colorBy = 'direction',
  density = 1,
  speed = 1,
  scale = 1,
  turbulence = 1,
  evolve = 0.15,
  trail = 0.85,
  lineWidth = 1,
  opacity = 0.8,
  glow = true,
  lightMode = false,
  pointer = 'swirl',
  pointerRadius = 18,
  pointerStrength = 1,
  clickBurst = true,
  className,
  style,
  children,
  ...props
}: FlowFieldProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const palette = colors && colors.length > 0 ? colors : DEFAULT_COLORS
  const paletteKey = palette.join('|')
  const settings = { field, colorBy, density, speed, scale, turbulence, evolve, trail, lineWidth, opacity, glow, lightMode, pointer, pointerRadius, pointerStrength, clickBurst }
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
    const strokes = paletteKey.split('|').map(rgb)
    const K = strokes.length
    const px = new Float32Array(MAX)
    const py = new Float32Array(MAX)
    const vx0 = new Float32Array(MAX)
    const vy0 = new Float32Array(MAX)
    const pace = new Float32Array(MAX)
    const life = new Float32Array(MAX)
    const segments = strokes.map(() => new Float32Array(MAX * 4))
    const counts = new Int32Array(K)
    const bursts: { x: number; y: number; age: number }[] = []
    const pointerAt = { x: 0, y: 0, on: false }
    let W = 1
    let H = 1
    let dpr = 1
    let raf = 0
    let last = 0
    let visible = true
    let clock = 0
    let seeded = false

    const spawn = (i: number) => {
      px[i] = Math.random() * W
      py[i] = Math.random() * H
      pace[i] = 0.6 + Math.random() * 0.8
      life[i] = 80 + Math.random() * 260
    }

    // The direction of the flow at a point, as a unit vector.
    const direction = (s: typeof settings, x: number, y: number, out: [number, number]) => {
      const side = Math.min(W, H)
      const u = (x / side) * 2.2 * s.scale
      const v = (y / side) * 2.2 * s.scale
      const t = clock
      const extra = 0.35 * s.turbulence
      if (s.field === 'curl') {
        const e = 0.02
        const psi = (a: number, b: number) => noise3(a, b, t) + extra * noise3(a * 2.1 + 9, b * 2.1 + 4, t * 1.3)
        const dx = psi(u, v + e) - psi(u, v - e)
        const dy = psi(u + e, v) - psi(u - e, v)
        const len = Math.hypot(dx, dy) || 1
        out[0] = dx / len
        out[1] = -dy / len
        return
      }
      let a: number
      if (s.field === 'angle') a = (noise3(u, v, t) + extra * (noise3(u * 2.3, v * 2.3, t * 1.4) - 0.5)) * TAU * s.turbulence
      else if (s.field === 'spiral') a = Math.atan2(y - H / 2, x - W / 2) + Math.PI / 2 + 0.45 + (noise3(u, v, t) - 0.5) * 1.6 * s.turbulence
      else a = Math.sin(v * 2.2 + (noise3(u * 0.5, v * 0.5, t) - 0.5) * 7 * s.turbulence + clock * 2) * 0.9 + (noise3(u, v, t + 5) - 0.5) * 0.6 * s.turbulence
      out[0] = Math.cos(a)
      out[1] = Math.sin(a)
    }

    const dir: [number, number] = [0, 0]

    const step = (dt: number, erase: boolean) => {
      const s = live.current
      clock += dt * s.evolve
      const n = clamp(Math.round(((W * H) / 300) * s.density), 150, MAX)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (erase) {
        ctx.globalCompositeOperation = 'destination-out'
        ctx.globalAlpha = lerp(0.35, 0.025, clamp(s.trail, 0, 1))
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, W, H)
      }
      counts.fill(0)
      const move = s.speed * 1.6 * dt * 60
      const reach = (Math.min(W, H) * s.pointerRadius) / 100
      for (let k = bursts.length - 1; k >= 0; k--) {
        bursts[k].age += dt
        if (bursts[k].age > 0.9) bursts.splice(k, 1)
      }
      for (let i = 0; i < n; i++) {
        if (!seeded || life[i] <= 0 || px[i] < -20 || px[i] > W + 20 || py[i] < -20 || py[i] > H + 20) {
          spawn(i)
          vx0[i] = px[i]
          vy0[i] = py[i]
        }
        direction(s, px[i], py[i], dir)
        let vx = dir[0]
        let vy = dir[1]
        if (pointerAt.on && s.pointer !== 'none') {
          const dx = px[i] - pointerAt.x
          const dy = py[i] - pointerAt.y
          const d = Math.hypot(dx, dy)
          if (d < reach && d > 0.5) {
            const f = (1 - d / reach) ** 2 * s.pointerStrength * 3
            const nx = dx / d
            const ny = dy / d
            if (s.pointer === 'swirl') {
              vx += -ny * f
              vy += nx * f
            } else if (s.pointer === 'repel') {
              vx += nx * f
              vy += ny * f
            } else {
              vx -= nx * f * 0.8
              vy -= ny * f * 0.8
            }
          }
        }
        for (const b of bursts) {
          const dx = px[i] - b.x
          const dy = py[i] - b.y
          const d = Math.hypot(dx, dy) || 1
          const ring = b.age * Math.min(W, H) * 1.1
          const f = Math.exp(-(((d - ring) / (Math.min(W, H) * 0.08)) ** 2)) * (1 - b.age / 0.9) * 4
          vx += (dx / d) * f
          vy += (dy / d) * f
        }
        const x0 = px[i]
        const y0 = py[i]
        px[i] += vx * move * pace[i]
        py[i] += vy * move * pace[i]
        life[i] -= 1
        let key: number
        if (s.colorBy === 'speed') key = (pace[i] - 0.6) / 0.8
        else if (s.colorBy === 'position') key = (px[i] / W + py[i] / H) / 2
        else key = (Math.atan2(vy, vx) + Math.PI) / TAU
        const bucket = Math.min(K - 1, Math.floor(clamp(key, 0, 0.9999) * K))
        const list = segments[bucket]
        const at = counts[bucket]++ * 4
        list[at] = x0
        list[at + 1] = y0
        list[at + 2] = px[i]
        list[at + 3] = py[i]
      }
      seeded = true
      ctx.globalCompositeOperation = s.lightMode ? 'source-over' : 'lighter'
      ctx.lineCap = 'round'
      for (const wide of s.glow && !s.lightMode ? [true, false] : [false]) {
        ctx.globalAlpha = wide ? s.opacity * 0.14 : s.opacity
        ctx.lineWidth = wide ? s.lineWidth * 4 : s.lineWidth
        for (let c = 0; c < K; c++) {
          if (!counts[c]) continue
          ctx.strokeStyle = strokes[c]
          ctx.beginPath()
          const list = segments[c]
          for (let j = 0, m = counts[c] * 4; j < m; j += 4) {
            ctx.moveTo(list[j], list[j + 1])
            ctx.lineTo(list[j + 2], list[j + 3])
          }
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 1 / 60
      last = now
      step(dt, true)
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
      seeded = false
      if (reduce) {
        // One still picture: let the trails build for a few seconds without erasing.
        for (let i = 0; i < 260; i++) step(1 / 60, false)
      } else wake()
    }

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      pointerAt.on = x >= 0 && y >= 0 && x <= r.width && y <= r.height
      pointerAt.x = x
      pointerAt.y = y
    }
    const onLeave = () => {
      pointerAt.on = false
    }
    const onClick = (e: MouseEvent) => {
      if (!live.current.clickBurst) return
      const r = root.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) bursts.push({ x, y, age: 0 })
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
      window.addEventListener('click', onClick)
      document.documentElement.addEventListener('pointerleave', onLeave)
    }
    resize()

    return () => {
      cancelAnimationFrame(raf)
      resizer.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('click', onClick)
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
