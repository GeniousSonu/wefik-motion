'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type SlimeMoldSeed = 'scatter' | 'ring' | 'center'
export type SlimeMoldPointer = 'attract' | 'repel' | 'none'

export type SlimeMoldProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Colour behind the network. */
  background?: string
  /** Colour of the faint trails. */
  color?: string
  /** Colour of the dense, bright trails. */
  accentColor?: string
  /** How many agents crawl about, up to 9000. */
  agents?: number
  /** Where the agents start. */
  seed?: SlimeMoldSeed
  /** Size of one cell of the trail map in pixels. Smaller is finer and heavier. */
  resolution?: number
  /** How far apart the left and right feelers sit, in degrees. */
  sensorAngle?: number
  /** How far ahead the feelers reach, in cells. */
  sensorDistance?: number
  /** How sharply an agent turns toward a stronger trail, in degrees. */
  turn?: number
  /** Cells an agent moves each step. */
  moveSpeed?: number
  /** How quickly trails fade, from 0 to 1. */
  decay?: number
  /** How much trails spread into their neighbours, from 0 to 1. */
  diffuse?: number
  /** Brightness of the network. */
  intensity?: number
  /** What the pointer does to the trails near it. */
  pointer?: SlimeMoldPointer
  /** How far the pointer reaches, as a percent of the shorter side. */
  pointerRadius?: number
  /** Scatter a handful of agents from the spot you click. */
  clickBurst?: boolean
}

const MAX = 9000
const TAU = Math.PI * 2

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)

const parse = (hex: string): [number, number, number] => {
  let h = (hex || '').trim().replace('#', '')
  if (h.length === 3) h = h.replace(/./g, '$&$&')
  const n = parseInt(h.slice(0, 6), 16)
  return h.length < 6 || Number.isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function SlimeMold({
  background = '#05060a',
  color = '#14b8a6',
  accentColor = '#fef08a',
  agents = 4500,
  seed = 'scatter',
  resolution = 3,
  sensorAngle = 40,
  sensorDistance = 9,
  turn = 22,
  moveSpeed = 1.1,
  decay = 0.06,
  diffuse = 0.5,
  intensity = 1,
  pointer = 'attract',
  pointerRadius = 12,
  clickBurst = true,
  className,
  style,
  children,
  ...props
}: SlimeMoldProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const settings = { agents, sensorAngle, sensorDistance, turn, moveSpeed, decay, diffuse, intensity, pointer, pointerRadius, clickBurst, color, accentColor }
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
    const ax = new Float32Array(MAX)
    const ay = new Float32Array(MAX)
    const aa = new Float32Array(MAX)
    const map = document.createElement('canvas')
    const mapCtx = map.getContext('2d')
    if (!mapCtx) return undefined
    const lut = new Uint8ClampedArray(256 * 4)
    let lutKey = ''
    const pointerAt = { x: 0, y: 0, on: false }
    const clicks: { x: number; y: number }[] = []
    let gw = 1
    let gh = 1
    let trail = new Float32Array(1)
    let scratch = new Float32Array(1)
    let image: ImageData | null = null
    let W = 1
    let H = 1
    let raf = 0
    let last = 0
    let visible = true

    const spawn = (i: number) => {
      if (seed === 'ring') {
        const a = Math.random() * TAU
        const r = Math.min(gw, gh) * 0.36
        ax[i] = gw / 2 + Math.cos(a) * r
        ay[i] = gh / 2 + Math.sin(a) * r
        aa[i] = a + Math.PI + (Math.random() - 0.5) * 0.6
      } else if (seed === 'center') {
        const a = Math.random() * TAU
        const r = Math.random() * Math.min(gw, gh) * 0.05
        ax[i] = gw / 2 + Math.cos(a) * r
        ay[i] = gh / 2 + Math.sin(a) * r
        aa[i] = Math.random() * TAU
      } else {
        ax[i] = Math.random() * gw
        ay[i] = Math.random() * gh
        aa[i] = Math.random() * TAU
      }
    }

    const buildLut = (c: string, d: string) => {
      const key = c + d
      if (key === lutKey) return
      lutKey = key
      const [r0, g0, b0] = parse(c)
      const [r1, g1, b1] = parse(d)
      for (let i = 0; i < 256; i++) {
        const t = i / 255
        const f = t < 0.5 ? t * 2 : 1
        const g = t < 0.5 ? 0 : (t - 0.5) * 2
        lut[i * 4] = (r0 * f) * (1 - g) + r1 * g
        lut[i * 4 + 1] = (g0 * f) * (1 - g) + g1 * g
        lut[i * 4 + 2] = (b0 * f) * (1 - g) + b1 * g
        lut[i * 4 + 3] = Math.min(255, i * 2.4)
      }
    }

    const sample = (x: number, y: number) => {
      const ix = ((x | 0) % gw + gw) % gw
      const iy = ((y | 0) % gh + gh) % gh
      return trail[iy * gw + ix]
    }

    const simulate = () => {
      const s = live.current
      const n = clamp(Math.round(s.agents), 100, MAX)
      const spread = (s.sensorAngle * Math.PI) / 180
      const turning = (s.turn * Math.PI) / 180
      const look = s.sensorDistance
      for (let i = 0; i < n; i++) {
        const a = aa[i]
        const f = sample(ax[i] + Math.cos(a) * look, ay[i] + Math.sin(a) * look)
        const l = sample(ax[i] + Math.cos(a - spread) * look, ay[i] + Math.sin(a - spread) * look)
        const r = sample(ax[i] + Math.cos(a + spread) * look, ay[i] + Math.sin(a + spread) * look)
        if (f < l && f < r) aa[i] += (Math.random() - 0.5) * 2 * turning
        else if (r > l) aa[i] += turning * (f > r ? 0.4 : 1)
        else if (l > r) aa[i] -= turning * (f > l ? 0.4 : 1)
        let x = ax[i] + Math.cos(aa[i]) * s.moveSpeed
        let y = ay[i] + Math.sin(aa[i]) * s.moveSpeed
        if (x < 0 || x >= gw) {
          x = clamp(x, 0, gw - 1)
          aa[i] = Math.PI - aa[i]
        }
        if (y < 0 || y >= gh) {
          y = clamp(y, 0, gh - 1)
          aa[i] = -aa[i]
        }
        ax[i] = x
        ay[i] = y
        const at = (y | 0) * gw + (x | 0)
        trail[at] = Math.min(1, trail[at] + 0.12)
      }
      // The pointer lays down food or clears the ground.
      if (pointerAt.on && s.pointer !== 'none') {
        const cx = pointerAt.x / (W / gw)
        const cy = pointerAt.y / (H / gh)
        const rad = Math.max(3, (Math.min(gw, gh) * s.pointerRadius) / 100)
        const sign = s.pointer === 'attract' ? 1 : -1
        for (let y = Math.max(0, Math.floor(cy - rad)); y < Math.min(gh, cy + rad); y++) {
          for (let x = Math.max(0, Math.floor(cx - rad)); x < Math.min(gw, cx + rad); x++) {
            const d = Math.hypot(x - cx, y - cy) / rad
            if (d < 1) {
              const at = y * gw + x
              trail[at] = clamp(trail[at] + sign * (1 - d) * (sign > 0 ? 0.04 : 0.6), 0, 1)
            }
          }
        }
      }
      while (clicks.length) {
        const c = clicks.pop()!
        const cx = c.x / (W / gw)
        const cy = c.y / (H / gh)
        for (let i = 0; i < n; i += 4) {
          const a = Math.random() * TAU
          ax[i] = clamp(cx + Math.cos(a) * 2, 0, gw - 1)
          ay[i] = clamp(cy + Math.sin(a) * 2, 0, gh - 1)
          aa[i] = a
        }
      }
      // Spread to the neighbours, then fade: a sideways pass and an up-and-down pass.
      for (let y = 0; y < gh; y++) {
        const row = y * gw
        for (let x = 0; x < gw; x++) {
          const l = trail[row + (x > 0 ? x - 1 : x)]
          const r = trail[row + (x < gw - 1 ? x + 1 : x)]
          scratch[row + x] = (l + trail[row + x] + r) / 3
        }
      }
      const keep = 1 - s.decay
      for (let y = 0; y < gh; y++) {
        const up = (y > 0 ? y - 1 : y) * gw
        const down = (y < gh - 1 ? y + 1 : y) * gw
        const row = y * gw
        for (let x = 0; x < gw; x++) {
          const blurred = (scratch[up + x] + scratch[row + x] + scratch[down + x]) / 3
          trail[row + x] = (trail[row + x] * (1 - s.diffuse) + blurred * s.diffuse) * keep
        }
      }
    }

    const paint = () => {
      if (!image) return
      const s = live.current
      buildLut(s.color, s.accentColor)
      const out = image.data
      const gain = 255 * s.intensity
      for (let i = 0, n = gw * gh; i < n; i++) {
        const v = Math.min(255, (trail[i] * gain) | 0) * 4
        out[i * 4] = lut[v]
        out[i * 4 + 1] = lut[v + 1]
        out[i * 4 + 2] = lut[v + 2]
        out[i * 4 + 3] = lut[v + 3]
      }
      mapCtx.putImageData(image, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(map, 0, 0, W, H)
    }

    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      if (last && now - last < 14) {
        raf = requestAnimationFrame(frame)
        return
      }
      last = now
      simulate()
      paint()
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
      canvas.width = W
      canvas.height = H
      gw = Math.max(16, Math.round(W / resolution))
      gh = Math.max(16, Math.round(H / resolution))
      map.width = gw
      map.height = gh
      trail = new Float32Array(gw * gh)
      scratch = new Float32Array(gw * gh)
      image = mapCtx.createImageData(gw, gh)
      for (let i = 0; i < MAX; i++) spawn(i)
      if (reduce) {
        for (let i = 0; i < 360; i++) simulate()
        paint()
      } else wake()
    }

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      pointerAt.x = e.clientX - r.left
      pointerAt.y = e.clientY - r.top
      pointerAt.on = pointerAt.x >= 0 && pointerAt.y >= 0 && pointerAt.x <= r.width && pointerAt.y <= r.height
    }
    const onLeave = () => {
      pointerAt.on = false
    }
    const onClick = (e: MouseEvent) => {
      if (!live.current.clickBurst) return
      const r = root.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) clicks.push({ x, y })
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
  }, [seed, resolution])

  return (
    <div {...props} ref={rootRef} style={{ background, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 block h-full w-full" />
      {children}
    </div>
  )
}
