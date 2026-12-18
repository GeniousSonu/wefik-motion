'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type IronFilingsProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Colour behind the needles. */
  background?: string
  /** Colour of the needles where the field is weak. */
  color?: string
  /** Colour of the needles where the field is strong. */
  accentColor?: string
  /** Distance between needles in pixels. */
  spacing?: number
  /** Length of a needle, as a fraction of the spacing. */
  length?: number
  /** Thickness of a needle in pixels. */
  width?: number
  /** How many magnetic poles drift about, from 0 to 6. They alternate north and south. */
  poles?: number
  /** How fast the poles drift. 0 holds them still. */
  drift?: number
  /** Overall brightness of the needles, from 0 to 1. */
  intensity?: number
  /** Seconds a needle takes to turn into line with the field. */
  response?: number
  /** How strongly the pointer acts as a pole. 0 turns it off. */
  pointerStrength?: number
  /** Flip the pointer between north and south when you click. */
  clickFlip?: boolean
}

const BUCKETS = 8
const MAX_CELLS = 9000

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)

const parse = (hex: string): [number, number, number] => {
  let h = (hex || '').trim().replace('#', '')
  if (h.length === 3) h = h.replace(/./g, '$&$&')
  const n = parseInt(h.slice(0, 6), 16)
  return h.length < 6 || Number.isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function IronFilings({
  background = '#06080f',
  color = '#3b5bdb',
  accentColor = '#a5f3fc',
  spacing = 18,
  length = 0.85,
  width = 1.4,
  poles = 3,
  drift = 0.3,
  intensity = 0.95,
  response = 0.15,
  pointerStrength = 1,
  clickFlip = true,
  className,
  style,
  children,
  ...props
}: IronFilingsProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const settings = { color, accentColor, spacing, length, width, poles, drift, intensity, response, pointerStrength, clickFlip }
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
    const segments = Array.from({ length: BUCKETS }, () => new Float32Array(MAX_CELLS * 4))
    const counts = new Int32Array(BUCKETS)
    const pointer = { x: 0, y: 0, on: false, sign: 1 }
    let ax = new Float32Array(0)
    let ay = new Float32Array(0)
    let am = new Float32Array(0)
    let W = 1
    let H = 1
    let dpr = 1
    let raf = 0
    let last = 0
    let visible = true
    let t = 0
    let step = 0
    let cols = 0
    let rows = 0

    const layout = (next: number) => {
      step = next
      cols = Math.floor(W / step) + 1
      rows = Math.floor(H / step) + 1
      ax = new Float32Array(cols * rows).fill(1)
      ay = new Float32Array(cols * rows)
      am = new Float32Array(cols * rows)
    }

    const draw = (dt: number) => {
      const s = live.current
      const side = Math.min(W, H)
      const wanted = Math.max(s.spacing, Math.sqrt((W * H) / MAX_CELLS))
      if (wanted !== step) layout(wanted)
      t += dt * s.drift
      const field: number[] = []
      const count = clamp(Math.round(s.poles), 0, 6)
      for (let i = 0; i < count; i++) {
        field.push(
          W * (0.5 + 0.38 * Math.sin(t * (0.7 + 0.23 * i) + i * 2.1)),
          H * (0.5 + 0.34 * Math.cos(t * (0.5 + 0.31 * i) + i * 1.3)),
          i % 2 === 0 ? 1 : -1,
        )
      }
      if (pointer.on && s.pointerStrength > 0) field.push(pointer.x, pointer.y, pointer.sign * s.pointerStrength * 2)
      const soft = (step * 1.5) ** 2
      const scale = side * 0.35
      const ease = 1 - Math.exp(-dt / Math.max(0.01, s.response))
      const x0 = (W - (cols - 1) * step) / 2
      const y0 = (H - (rows - 1) * step) / 2
      counts.fill(0)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          const x = x0 + c * step
          const y = y0 + r * step
          let ex = 0
          let ey = 0
          for (let p = 0; p < field.length; p += 3) {
            const dx = x - field[p]
            const dy = y - field[p + 1]
            const k = field[p + 2] / (dx * dx + dy * dy + soft)
            ex += dx * k
            ey += dy * k
          }
          const m = Math.hypot(ex, ey)
          // A needle has no head, so it turns by twice its angle and never flips over.
          const tx = m > 1e-9 ? (ex * ex - ey * ey) / (m * m) : 1
          const ty = m > 1e-9 ? (2 * ex * ey) / (m * m) : 0
          ax[i] += (tx - ax[i]) * ease
          ay[i] += (ty - ay[i]) * ease
          am[i] += (1 - Math.exp(-m * scale) - am[i]) * ease
          const theta = Math.atan2(ay[i], ax[i]) / 2
          const half = (step * s.length * (0.55 + 0.45 * am[i])) / 2
          const bucket = Math.min(BUCKETS - 1, Math.floor(am[i] * BUCKETS))
          const list = segments[bucket]
          const at = counts[bucket]++ * 4
          const dx = Math.cos(theta) * half
          const dy = Math.sin(theta) * half
          list[at] = x - dx
          list[at + 1] = y - dy
          list[at + 2] = x + dx
          list[at + 3] = y + dy
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.lineCap = 'round'
      const [r0, g0, b0] = parse(s.color)
      const [r1, g1, b1] = parse(s.accentColor)
      for (let b = 0; b < BUCKETS; b++) {
        if (!counts[b]) continue
        const f = (b + 0.5) / BUCKETS
        ctx.strokeStyle = `rgb(${Math.round(r0 + (r1 - r0) * f)},${Math.round(g0 + (g1 - g0) * f)},${Math.round(b0 + (b1 - b0) * f)})`
        ctx.globalAlpha = clamp((0.25 + 0.75 * f) * s.intensity, 0, 1)
        ctx.lineWidth = s.width * (0.8 + 0.5 * f)
        ctx.beginPath()
        const list = segments[b]
        for (let j = 0, n = counts[b] * 4; j < n; j += 4) {
          ctx.moveTo(list[j], list[j + 1])
          ctx.lineTo(list[j + 2], list[j + 3])
        }
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 1 / 60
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
      W = Math.max(1, root.clientWidth)
      H = Math.max(1, root.clientHeight)
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      step = 0
      if (reduce) for (let i = 0; i < 40; i++) draw(0.1)
      else wake()
    }
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      pointer.on = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height
    }
    const onLeave = () => {
      pointer.on = false
    }
    const onClick = () => {
      if (pointer.on && live.current.clickFlip) pointer.sign = -pointer.sign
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
  }, [])

  return (
    <div {...props} ref={rootRef} style={{ background, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 block h-full w-full" />
      {children}
    </div>
  )
}
