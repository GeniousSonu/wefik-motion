'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

export type MosaicProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Pictures the photos are cut from. A few dozen look best; fewer simply repeat. */
  images: string[]
  /** What the photos form. One to four characters read best. */
  word?: string
  /** The first half of the headline. `<em>` is set in the serif. */
  start?: React.ReactNode
  /** The second half of the headline. */
  end?: React.ReactNode
  /** The button that forms the word. */
  action?: string
  /** A line or two under the finished word. */
  closing?: React.ReactNode
  /** A name at the top. */
  brand?: React.ReactNode
  /** Typeface of the word and of `<em>`. */
  font?: string
}

type Loop = { points: [number, number][]; at: number[]; length: number }

/** The closed outlines of a shape on a grid, as loops to travel along. */
export function outline(inside: (x: number, y: number) => boolean, cols: number, rows: number, cell = 1): Loop[] {
  const edge = { t: [0.5, 0], r: [1, 0.5], b: [0.5, 1], l: [0, 0.5] }
  // Marching squares: which sides of a cell the outline crosses, for each pattern of its four corners.
  const cases: Record<number, string[]> = { 1: ['lb'], 2: ['br'], 3: ['lr'], 4: ['rt'], 5: ['lt', 'rb'], 6: ['bt'], 7: ['lt'], 8: ['tl'], 9: ['tb'], 10: ['tr', 'bl'], 11: ['tr'], 12: ['rl'], 13: ['rb'], 14: ['bl'] }
  const next = new Map<string, { from: [number, number]; to: [number, number] }>()
  for (let j = -1; j < rows; j++) {
    for (let i = -1; i < cols; i++) {
      const pattern = (inside(i, j) ? 8 : 0) | (inside(i + 1, j) ? 4 : 0) | (inside(i + 1, j + 1) ? 2 : 0) | (inside(i, j + 1) ? 1 : 0)
      for (const sides of cases[pattern] ?? []) {
        const [from, to] = [...sides].map((side) => {
          const [dx, dy] = edge[side as keyof typeof edge]
          return [(i + dx) * cell, (j + dy) * cell] as [number, number]
        })
        next.set(String(from), { from, to })
      }
    }
  }
  const loops: Loop[] = []
  while (next.size) {
    let [key, segment] = next.entries().next().value!
    const raw: [number, number][] = []
    while (segment) {
      next.delete(key)
      raw.push(segment.from)
      key = String(segment.to)
      segment = next.get(key)!
    }
    if (raw.length <= 20) continue
    // Smooth away the pixel steps.
    const points = raw.map((_, i) => {
      let x = 0
      let y = 0
      for (let o = -4; o <= 4; o++) {
        const [px, py] = raw[(i + o + raw.length) % raw.length]
        x += px
        y += py
      }
      return [x / 9, y / 9] as [number, number]
    })
    const at = [0]
    for (let i = 1; i <= points.length; i++) {
      const [ax, ay] = points[i - 1]
      const [bx, by] = points[i % points.length]
      at.push(at[i - 1] + Math.hypot(bx - ax, by - ay))
    }
    loops.push({ points, at, length: at[points.length] })
  }
  return loops
}

/** The point `distance` round a loop, and the direction straight out from the line there. */
function along({ points, at, length }: Loop, distance: number) {
  const s = ((distance % length) + length) % length
  let low = 0
  let high = points.length
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (at[middle] <= s) low = middle
    else high = middle
  }
  const [ax, ay] = points[low]
  const [bx, by] = points[(low + 1) % points.length]
  const f = (s - at[low]) / (at[low + 1] - at[low] || 1)
  const run = Math.hypot(bx - ax, by - ay) || 1
  return [ax + (bx - ax) * f, ay + (by - ay) * f, -(by - ay) / run, (bx - ax) / run]
}

type Tile = { loop: number; s: number; off: number; jit: number; image: number; x: number; y: number; z: number; turn: number; kx: number; ky: number; swell: number; drifts: boolean }
type Scene = { width: number; height: number; unit: number; loops: Loop[]; tiles: Tile[] }
type Stage = 'drift' | 'leaving' | 'formed'

const rand = (from: number, to: number) => from + Math.random() * (to - from)
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** Cuts a picture once, sharp and at two strengths of blur, so drawing it again and again stays cheap. */
function cut(image: HTMLImageElement) {
  const small = document.createElement('canvas')
  small.width = 128
  small.height = 92
  const scale = Math.max(128 / image.width, 92 / image.height)
  small.getContext('2d')?.drawImage(image, 64 - (image.width * scale) / 2, 46 - (image.height * scale) / 2, image.width * scale, image.height * scale)
  return [0, 3, 8].map((blur) => {
    const canvas = document.createElement('canvas')
    canvas.width = 160
    canvas.height = 124
    const context = canvas.getContext('2d')
    if (context) {
      context.filter = blur ? `blur(${blur}px)` : 'none'
      context.drawImage(small, 16, 16)
    }
    return canvas
  })
}

/** Lays the word out on a hidden canvas and shares the photos along its outlines. */
function build(word: string, font: string, width: number, height: number, images: number): Scene {
  const cell = 4
  const unit = Math.min(width, height * 1.6) / 1000
  const cols = Math.ceil(width / cell)
  const rows = Math.ceil(height / cell)
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const context = canvas.getContext('2d', { willReadFrequently: true })
  let loops: Loop[] = []
  if (context?.measureText) {
    const narrow = width < 700
    let size = 100
    const measure = () => {
      context.font = `italic 400 ${size}px ${font}`
      return context.measureText(word)
    }
    let box = measure()
    const tall = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent
    size *= Math.min((cols * (narrow ? 0.9 : 0.62)) / box.width, (rows * (narrow ? 0.5 : 0.74)) / tall) || 1
    box = measure()
    context.fillText(word, cols / 2 - box.width / 2, rows * (narrow ? 0.45 : 0.49) + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
    const pixels = context.getImageData?.(0, 0, cols, rows).data
    if (pixels) loops = outline((x, y) => x >= 0 && y >= 0 && x < cols && y < rows && pixels[(y * cols + x) * 4 + 3] > 110, cols, rows, cell)
  }
  const total = loops.reduce((sum, loop) => sum + loop.length, 0)
  const count = Math.round(Math.min(720, total / (7 * unit + 1.2)))
  const tile = (loop: number, s: number, i: number, drifts: boolean): Tile => ({
    loop, s, drifts, off: rand(-10, 10) * unit, jit: rand(0.65, 1.35), image: (i * 7) % Math.max(1, images), x: rand(-0.1, 1.1), y: rand(-0.08, 1.08), z: Math.random(), turn: rand(0, 6.28), kx: rand(-30, 30), ky: rand(-24, 24), swell: rand(-0.06, 0.28),
  })
  const tiles: Tile[] = []
  loops.forEach((loop, index) => {
    const n = Math.round((count * loop.length) / total)
    for (let k = 0; k < n; k++) tiles.push(tile(index, (k / n) * loop.length, tiles.length, tiles.length % 6 === 0))
  })
  // Without an outline to form there is still something to drift.
  if (!tiles.length) for (let i = 0; i < 80; i++) tiles.push(tile(-1, 0, i, true))
  tiles.sort((a, b) => a.z - b.z)
  return { width, height, unit, loops, tiles }
}

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current'
const pill = `cursor-pointer rounded-full border border-current/15 bg-(--paper) text-xs font-medium tracking-wide transition-colors hover:bg-(--ink) hover:text-(--paper) ${focus}`
// The two halves start side by side in the middle and part to the edges when the word forms.
const half =
  'absolute top-1/2 -translate-y-1/2 whitespace-nowrap transition-[left,top,translate] duration-[1200ms] ease-[cubic-bezier(.75,0,.2,1)] [animation:wefik-mosaic-in_1.1s_2.3s_backwards] group-data-[formed]:-translate-x-1/2 motion-reduce:transition-none motion-reduce:[animation:none] [&_em]:text-[1.18em] [&_em]:[font-family:var(--serif)]'

/** A first screen of drifting photos that stream together into a word or number at the press of a button. */
export function Mosaic({
  images,
  word = '99',
  start = <><em>99</em> parts.</>,
  end = <>One <em>library.</em></>,
  action = 'Step inside',
  closing = <>Behind every effect, one file.<br />Behind every file, one command.</>,
  brand,
  font = 'var(--font-instrument-serif, "Instrument Serif"), "Iowan Old Style", Georgia, serif',
  className,
  style,
  ...props
}: MosaicProps) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const serif = useRef<HTMLSpanElement>(null)
  const scene = useRef<Scene | null>(null)
  const sprites = useRef<HTMLCanvasElement[][]>([])
  // Everything the drawing keeps between frames.
  const now = useRef({ born: 0, pressed: 0, stage: 'drift' as Stage, mx: 0, my: 0, px: 0, py: 0, cx: NaN, cy: NaN, energy: 0, loose: 0 })
  const [stage, setStage] = useState<Stage>('drift')
  // Counts replays, so the opening plays again.
  const [run, setRun] = useState(0)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const formed = stage === 'formed'

  const go = useCallback((next: Stage) => {
    now.current.stage = next
    now.current.pressed = performance.now()
    setStage(next)
  }, [])

  const draw = useCallback(
    (time: number) => {
      const context = canvas.current?.getContext('2d')
      const world = scene.current
      if (!context?.clearRect || !world) return
      const { width, height, unit, loops, tiles } = world
      const state = now.current
      const still = !motionSafe
      const seconds = still ? 0 : time / 1000
      const since = still ? 9 : (time - state.born) / 1000
      const pressed = (time - state.pressed) / 1000
      state.px += (state.mx - state.px) * 0.05
      state.py += (state.my - state.py) * 0.05
      state.energy *= 0.97
      state.loose += (state.energy - state.loose) * 0.06
      context.clearRect(0, 0, width, height)

      const paint = (image: number, level: number, x: number, y: number, size: number, alpha: number) => {
        const sprite = sprites.current[image]?.[level]
        if (!sprite || alpha <= 0.01) return
        context.globalAlpha = alpha
        context.drawImage(sprite, x - size * 0.625, y - size * 0.484, size * 1.25, size * 0.969)
      }
      // The opening: nothing, then faint photos, then everything.
      const rise = ease(clamp((since - 1.2) / 1.1)) * 0.22 + ease(clamp((since - 2.4) / 1.2)) * 0.78
      const near = 0.9 + 0.1 * ease(clamp((since - 1.2) / 2.4))
      const origin = root.current!.getBoundingClientRect()
      const words = [...root.current!.querySelectorAll('[data-words]')].map((element) => element.getBoundingClientRect())

      for (const tile of tiles) {
        if (state.stage !== 'formed') {
          if (!tile.drifts) continue
          const size = (14 + tile.z * tile.z * 96) * Math.min(1, width / 1100 + 0.35)
          let x = (tile.x + Math.sin(seconds * 0.13 + tile.turn) * 0.012) * width + state.px * tile.z * 70
          let y = (tile.y + Math.cos(seconds * 0.11 + tile.turn) * 0.014) * height + state.py * tile.z * 50
          x = width / 2 + (x - width / 2) * near
          y = height / 2 + (y - height / 2) * near
          const out = state.stage === 'leaving' ? ease(clamp(pressed / 1.1)) : 0
          x += (x - width / 2) * out * 1.8
          y += (y - height / 2) * out * 1.8
          const focusOff = Math.abs(tile.z - 0.55)
          const level = focusOff < 0.16 ? 0 : focusOff < 0.3 ? 1 : 2
          // Stay faint behind the words so they can always be read.
          const hidden = words.some((box) => x > box.left - origin.left - size * 0.5 && x < box.right - origin.left + size * 0.5 && y > box.top - origin.top - size * 0.4 && y < box.bottom - origin.top + size * 0.4)
          paint(tile.image, level, x, y, size * (1 + out), (hidden && !out ? 0.12 : level === 2 ? 0.7 : 1) * (1 - out) * rise)
          continue
        }
        if (tile.loop < 0) continue
        const loop = loops[tile.loop]
        const s = tile.s + seconds * 22
        const turn = (s / loop.length) * Math.PI * 2
        // Size swells and shrinks along the stroke, as if the ribbon came near and went far.
        const depth = 0.5 + 0.32 * Math.sin(turn * 2 + seconds * 0.25) + 0.18 * Math.sin(turn * 5 - seconds * 0.4)
        const [lx, ly, nx, ny] = along(loop, s)
        const tx = lx + nx * tile.off + state.px * depth * 34
        const ty = ly + ny * tile.off + state.py * depth * 24
        // They arrive sweeping from left to right.
        const k = still ? 1 : ease(clamp((pressed - (tx / width) * 0.9 - (tile.turn % 1) * 0.25) / 1.1))
        const fromX = tx + (tile.x - 0.5) * width * 0.5
        const fromY = ty + height * (0.35 + tile.z * 0.3)
        // Moving the pointer loosens the word a little; it gathers again when the pointer rests.
        const spread = state.loose * k * unit
        paint(
          tile.image,
          0,
          fromX + (tx - fromX) * k + (tile.kx + Math.sin(seconds * 1.7 + tile.turn) * 5) * spread,
          fromY + (ty - fromY) * k + (tile.ky + Math.cos(seconds * 1.4 + tile.turn) * 5) * spread,
          (7 + 34 * depth * depth) * unit * tile.jit * (1 + state.loose * tile.swell),
          k,
        )
      }
      context.globalAlpha = 1
      if (state.stage === 'leaving' && pressed > 1.1) go('formed')
    },
    [motionSafe, go],
  )

  // A list written inline is a new array on every render, so compare what is in it.
  const sources = images.join('\n')

  // Loads the photos, sizes the canvas and lays out the word; again whenever the size changes.
  useEffect(() => {
    const element = root.current
    const surface = canvas.current
    if (!element || !surface) return
    let live = true
    let ready = false
    const size = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      const context = surface.getContext('2d')
      if (!live || !ready || !width || !height || !context) return
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      surface.width = width * ratio
      surface.height = height * ratio
      context.setTransform?.(ratio, 0, 0, ratio, 0, 0)
      scene.current = build(word, getComputedStyle(serif.current!).fontFamily, width, height, sprites.current.length)
      draw(performance.now())
    }
    const load = (source: string) =>
      new Promise<HTMLImageElement | null>((done) => {
        const image = new Image()
        image.onload = () => done(image)
        image.onerror = () => done(null)
        image.src = source
      })
    const family = getComputedStyle(serif.current!).fontFamily
    void Promise.all([Promise.all(sources.split('\n').map(load)), document.fonts?.load(`italic 100px ${family}`).catch(() => null)]).then(([loaded]) => {
      if (!live) return
      sprites.current = loaded.filter((image) => image !== null).map(cut)
      ready = true
      now.current.born = performance.now()
      size()
    })
    const watcher = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(size)
    watcher?.observe(element)
    return () => {
      live = false
      watcher?.disconnect()
    }
  }, [sources, word, font, draw])

  useRafLoop(draw, motionSafe && onScreen)

  // Without motion there is no loop, so each change of stage is drawn once.
  useEffect(() => {
    if (!motionSafe) draw(performance.now())
  }, [stage, motionSafe, draw])

  const away = () => {
    now.current.cx = NaN
  }

  return (
    <section
      {...props}
      ref={root}
      data-formed={formed || undefined}
      onPointerMove={(event) => {
        if (!motionSafe) return
        const box = event.currentTarget.getBoundingClientRect()
        const x = event.clientX - box.left
        const y = event.clientY - box.top
        const state = now.current
        if (formed && !Number.isNaN(state.cx)) state.energy = Math.min(1, state.energy + Math.hypot(x - state.cx, y - state.cy) / (box.width * 0.8))
        Object.assign(state, { cx: x, cy: y, mx: x / box.width - 0.5, my: y / box.height - 0.5 })
      }}
      onPointerLeave={away}
      onPointerUp={(event) => {
        if (event.pointerType === 'touch') away()
      }}
      style={{ '--paper': '#fbfaf5', '--ink': '#14130f', '--serif': font, ...style } as React.CSSProperties}
      className={cn('group relative h-svh min-h-[34rem] w-full overflow-hidden bg-(--paper) text-(--ink)', className)}
    >
      <style href="wefik-mosaic" precedence="default">{`@keyframes wefik-mosaic-in { from { opacity: 0; filter: blur(10px) } }`}</style>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <span ref={serif} aria-hidden="true" className="invisible absolute [font-family:var(--serif)]" />
      <div key={run} className="contents">
        {brand && (
          <p className="absolute inset-x-0 top-5 text-center text-xs font-medium tracking-[0.3em] uppercase [animation:wefik-mosaic-in_1.1s_.5s_backwards] motion-reduce:[animation:none]">{brand}</p>
        )}
        <h1 className="text-[clamp(1.75rem,3.4vw,3.25rem)] tracking-tight">
          <span data-words className={cn(half, 'left-[calc(50%-0.18em)] -translate-x-full group-data-[formed]:top-[14%] group-data-[formed]:left-1/2 sm:group-data-[formed]:top-1/2 sm:group-data-[formed]:left-[10%]')}>
            {start}
          </span>{' '}
          <span data-words className={cn(half, 'left-[calc(50%+0.18em)] group-data-[formed]:top-[76%] group-data-[formed]:left-1/2 sm:group-data-[formed]:top-1/2 sm:group-data-[formed]:left-[89%]')}>
            {end}
          </span>
        </h1>
        {stage !== 'formed' && (
          <div className="absolute top-[calc(50%+3rem)] left-1/2 -translate-x-1/2 [animation:wefik-mosaic-in_.9s_2.65s_backwards] motion-reduce:[animation:none]">
            <button
              type="button"
              data-words
              disabled={stage === 'leaving'}
              onClick={() => go(motionSafe ? 'leaving' : 'formed')}
              className={cn(pill, 'px-6 py-3 whitespace-nowrap transition-[opacity,color,background-color] duration-300 disabled:pointer-events-none disabled:opacity-0')}
            >
              {action}
            </button>
          </div>
        )}
      </div>
      {formed && (
        <>
          <p className="pointer-events-none absolute inset-x-0 bottom-[3.5%] px-5 text-center text-sm leading-relaxed [animation:wefik-mosaic-in_1s_.6s_backwards] motion-reduce:[animation:none]">{closing}</p>
          <button
            type="button"
            onClick={() => {
              now.current.born = performance.now()
              go('drift')
              setRun((count) => count + 1)
            }}
            className={cn(pill, 'absolute top-4 right-4 px-5 py-2.5')}
          >
            Replay
          </button>
        </>
      )}
    </section>
  )
}
