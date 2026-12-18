'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type ShapeGridShape = 'mixed' | 'circle' | 'pill' | 'star'
export type ShapeGridColor = string | [string, string]

export type ShapeGridProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Distance between shapes in pixels. */
  gap?: number
  /** Which shapes fill the grid. */
  shape?: ShapeGridShape
  /** Colours to pick from. A pair of colours makes a gradient shape. */
  palette?: ShapeGridColor[]
  /** Colour behind the shapes. */
  background?: string
  /** How far the pointer reaches, as a percent of the shorter side. */
  radius?: number
  /** Seconds a shape takes to grow. */
  speedIn?: number
  /** Seconds a shape takes to shrink back. */
  speedOut?: number
  /** Size of a resting shape, as a fraction of its full size. */
  restScale?: number
  /** Smallest size a shape grows to. */
  minHoverScale?: number
  /** Largest size a shape grows to. */
  maxHoverScale?: number
  /** How fast a click ripple travels, in pixels per second. */
  waveSpeed?: number
  /** Width of a click ripple in pixels. */
  waveWidth?: number
  /** Let shapes grow under the pointer. */
  interactive?: boolean
  /** Send a ripple across the grid on click. */
  clickWave?: boolean
  /** Send a ripple across the grid when it first appears. */
  introWave?: boolean
}

const DEFAULT_PALETTE: ShapeGridColor[] = [
  '#22c55e',
  '#06b6d4',
  '#f97316',
  '#ef4444',
  '#facc15',
  '#ec4899',
  '#9ca3af',
  '#a78bfa',
  '#60a5fa',
  '#34d399',
  ['#6366f1', '#3b82f6'],
  ['#06b6d4', '#6366f1'],
  ['#22c55e', '#06b6d4'],
  ['#f97316', '#ef4444'],
  ['#8b5cf6', '#06b6d4'],
  ['#3b82f6', '#8b5cf6'],
  ['#34d399', '#3b82f6'],
]

type Cell = {
  x: number
  y: number
  kind: 'circle' | 'pill' | 'star'
  color: ShapeGridColor
  angle: number
  size: number
  scale: number
  maxScale: number
  hovered: boolean
  points: number
  inner: number
}

const rnd = (min: number, max: number) => Math.random() * (max - min) + min
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
const smooth = (t: number) => {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}
// Share of the remaining distance covered this frame, so a shape reaches 95% of the way in `seconds`.
const ease = (seconds: number, dt: number) => (seconds <= 0 ? 1 : 1 - Math.pow(0.05, dt / seconds))

function draw(ctx: CanvasRenderingContext2D, cell: Cell) {
  if (cell.kind === 'circle') {
    ctx.beginPath()
    ctx.arc(0, 0, cell.size / 1.5, 0, Math.PI * 2)
  } else if (cell.kind === 'pill') {
    const w = (cell.size / 1.4) * 0.48
    const h = cell.size / 1.4
    ctx.beginPath()
    if (typeof ctx.roundRect === 'function') ctx.roundRect(-w, -h, w * 2, h * 2, w)
    else ctx.rect(-w, -h, w * 2, h * 2)
  } else {
    ctx.beginPath()
    for (let i = 0; i < cell.points * 2; i++) {
      const a = (i * Math.PI) / cell.points - Math.PI / 2
      const r = i % 2 === 0 ? cell.size : cell.size * cell.inner
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    ctx.closePath()
  }
  ctx.fill()
}

export function ShapeGrid({
  gap = 40,
  shape = 'mixed',
  palette,
  background = '#080808',
  radius = 30,
  speedIn = 0.5,
  speedOut = 0.6,
  restScale = 0.09,
  minHoverScale = 1,
  maxHoverScale = 3,
  waveSpeed = 1200,
  waveWidth = 180,
  interactive = true,
  clickWave = true,
  introWave = true,
  className,
  style,
  children,
  ...props
}: ShapeGridProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wakeRef = useRef<VoidFunction>(() => undefined)
  const settings = { radius, speedIn, speedOut, restScale, minHoverScale, maxHoverScale, waveSpeed, waveWidth, interactive, clickWave, introWave }
  const live = useRef(settings)
  const colors = palette && palette.length > 0 ? palette : DEFAULT_PALETTE
  const colorKey = JSON.stringify(colors)

  useEffect(() => {
    live.current = settings
    wakeRef.current()
  })

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!root || !canvas || !ctx) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const kinds: Cell['kind'][] = shape === 'mixed' ? ['circle', 'pill', 'star', 'star'] : [shape]
    const choices = JSON.parse(colorKey) as ShapeGridColor[]
    let width = 1
    let height = 1
    let dpr = 1
    let cells: Cell[] = []
    let raf = 0
    let last = 0
    let visible = true
    let activity = 0
    let frames = 0
    let clearUntil = 0
    let pointer: { x: number; y: number } | null = null
    let waves: { x: number; y: number; start: number }[] = []
    let masks: { left: number; top: number; right: number; bottom: number }[] = []

    const restyle = (cell: Cell) => {
      cell.points = 4 + Math.floor(rnd(0, 7))
      cell.inner = rnd(0.1, 0.5)
    }

    const build = () => {
      const cols = Math.max(1, Math.floor(width / gap))
      const rows = Math.max(1, Math.floor(height / gap))
      const left = (width - (cols - 1) * gap) / 2
      const top = (height - (rows - 1) * gap) / 2
      cells = []
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cell: Cell = {
            x: left + col * gap,
            y: top + row * gap,
            kind: pick(kinds),
            color: pick(choices),
            angle: rnd(0, Math.PI * 2),
            size: gap * 0.38,
            scale: live.current.restScale,
            maxScale: rnd(live.current.minHoverScale, live.current.maxHoverScale),
            hovered: false,
            points: 5,
            inner: 0.4,
          }
          restyle(cell)
          cells.push(cell)
        }
      }
    }

    const readMasks = () => {
      const box = root.getBoundingClientRect()
      masks = [...root.querySelectorAll('[data-shape-mask]')].map((el) => {
        const r = el.getBoundingClientRect()
        return { left: r.left - box.left, top: r.top - box.top, right: r.right - box.left, bottom: r.bottom - box.top }
      })
    }

    const sendWave = (x: number, y: number) => {
      const now = performance.now()
      waves.push({ x, y, start: now })
      clearUntil = now + (Math.hypot(width, height) / live.current.waveSpeed) * 1000
      wake()
    }

    const tick = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      const s = live.current
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60
      last = now
      const reach = Math.min(width, height) * (s.radius / 100)
      const far = Math.hypot(width, height)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      activity *= Math.pow(0.93, dt * 60)
      waves = waves.filter((w) => ((now - w.start) / 1000) * s.waveSpeed < far + s.waveWidth)
      if (frames++ % 10 === 0) readMasks()
      const holdOpen = now < clearUntil
      const grow = ease(s.speedIn, dt)
      const shrink = ease(s.speedOut, dt)
      const pad = gap / 2
      let moving = activity > 0.001 || waves.length > 0 || holdOpen

      for (const cell of cells) {
        const hidden = !holdOpen && masks.some((m) => cell.x >= m.left - pad && cell.x <= m.right + pad && cell.y >= m.top - pad && cell.y <= m.bottom + pad)
        let target = 0
        if (!hidden) {
          let touch = 0
          if (pointer && activity > 0.001) {
            touch = smooth(1 - Math.hypot(cell.x - pointer.x, cell.y - pointer.y) / reach) * activity
            if (touch > 0.05 && !cell.hovered) {
              cell.hovered = true
              cell.maxScale = rnd(s.minHoverScale, s.maxHoverScale)
              cell.angle = rnd(0, Math.PI * 2)
              if (cell.kind === 'star') restyle(cell)
            } else if (touch <= 0.05) cell.hovered = false
          } else cell.hovered = false
          let ripple = 0
          for (const w of waves) {
            const edge = ((now - w.start) / 1000) * s.waveSpeed
            const t = 1 - Math.abs(Math.hypot(cell.x - w.x, cell.y - w.y) - edge) / s.waveWidth
            if (t > 0) ripple = Math.max(ripple, Math.sin(Math.PI * t))
          }
          target = s.restScale + Math.max(touch, ripple) * (cell.maxScale - s.restScale)
        }
        cell.scale += (target - cell.scale) * (target > cell.scale ? grow : shrink)
        if (hidden && cell.scale < 0.005) cell.scale = 0
        if (Math.abs(target - cell.scale) > 0.002) moving = true
        if (cell.scale < s.restScale * 0.15) continue
        ctx.save()
        ctx.translate(cell.x, cell.y)
        ctx.rotate(cell.angle)
        ctx.scale(cell.scale, cell.scale)
        if (typeof cell.color === 'string') ctx.fillStyle = cell.color
        else {
          const g = ctx.createRadialGradient(0, -cell.size * 0.3, 0, 0, cell.size * 0.3, cell.size * 1.5)
          g.addColorStop(0, cell.color[0])
          g.addColorStop(1, cell.color[1])
          ctx.fillStyle = g
        }
        draw(ctx, cell)
        ctx.restore()
      }
      if (moving && !reduce) raf = requestAnimationFrame(tick)
      else last = 0
    }

    function wake() {
      if (raf || !visible || document.hidden) return
      raf = requestAnimationFrame(tick)
    }
    wakeRef.current = wake

    const resize = () => {
      width = Math.max(1, root.clientWidth)
      height = Math.max(1, root.clientHeight)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      build()
      wake()
    }

    const onMove = (e: PointerEvent) => {
      if (!live.current.interactive) return
      const r = root.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      if (x < 0 || y < 0 || x > r.width || y > r.height) return
      pointer = { x, y }
      activity = 1
      wake()
    }
    const onClick = (e: MouseEvent) => {
      if (!live.current.clickWave) return
      const r = root.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) sendWave(x, y)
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
    }
    resize()
    if (live.current.introWave && !reduce) sendWave(width / 2, height / 2)

    return () => {
      wakeRef.current = () => undefined
      cancelAnimationFrame(raf)
      resizer.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('click', onClick)
    }
  }, [gap, shape, colorKey])

  return (
    <div {...props} ref={rootRef} style={{ background, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 block h-full w-full" />
      {children}
    </div>
  )
}
