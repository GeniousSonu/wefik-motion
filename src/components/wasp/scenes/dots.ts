import { activity, animate, onFrame, prefersReducedMotion, type Playable } from '@/lib/wefik/wasp'
import { inView } from '@/lib/wefik/wasp-scroll'
import type { Setup } from './Later'

const PERIOD = 2.4

/** One WASP animation for every dot, drawn on one canvas. When the dots leave the view they all stop, and the numbers say so. */
export const setup: Setup = (root) => {
  const canvas = root.querySelector('canvas')!
  const pen = canvas.getContext('2d')!
  const out = Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-out]')].map((each) => [each.dataset.out, each]))
  const count = (navigator.hardwareConcurrency ?? 8) <= 4 ? 200 : 500
  root.querySelectorAll('[data-count]').forEach((each) => (each.textContent = String(count)))

  let [width, height, columns, rows] = [0, 0, 1, 1]
  const dots = Array.from({ length: count }, () => ({ y: -1 }))
  const draw = () => {
    pen.clearRect(0, 0, width, height)
    pen.fillStyle = '#facc15'
    pen.beginPath()
    const [across, down] = [width / columns, height / (rows + 1)]
    dots.forEach(({ y }, index) => {
      const x = ((index % columns) + 0.5) * across
      const top = (Math.floor(index / columns) + 1) * down + y * down * 0.75
      const size = Math.min(across, down) * (0.13 + (y + 1) * 0.09)
      pen.moveTo(x + size, top)
      pen.arc(x, top, size, 0, Math.PI * 2)
    })
    pen.fill()
  }

  // Each dot starts a little further along than its neighbour, which is all a wave is.
  let from = { column: 0, row: 0 }
  const moments = (index: number) => {
    const [column, row] = [index % columns, Math.floor(index / columns)]
    return PERIOD * 4 - Math.hypot(column - from.column, (row - from.row) * 1.6) * 0.11
  }
  const waves: Playable[] = dots.map((dot) => animate(dot, { y: [-1, 1] }, { duration: PERIOD / 2, ease: 'inOutSine', repeat: Infinity, yoyo: true, autoplay: false }))
  const spread = () => {
    waves.forEach((wave, index) => wave.seek(moments(index)))
    draw()
  }

  const fit = () => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight]
    if (!w || (w === width && h === height)) return
    ;[width, height] = [w, h]
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = w * scale
    canvas.height = h * scale
    pen.setTransform(scale, 0, 0, scale, 0, 0)
    // The nearest shape that leaves no row unfinished.
    const ideal = Math.sqrt((count * w) / h)
    const off = (each: number) => Math.abs(Math.log(each / ideal))
    columns = [8, 10, 20, 25, 40, 50, 100].filter((each) => count % each === 0).reduce((best, each) => (off(each) < off(best) ? each : best))
    rows = count / columns
    from = { column: columns / 2, row: rows / 2 }
    spread()
  }
  const sizes = new ResizeObserver(fit)
  sizes.observe(canvas)
  fit()

  const press = (event: PointerEvent) => {
    from = { column: (event.offsetX / width) * columns, row: (event.offsetY / height) * (rows + 1) - 1 }
    spread()
  }
  canvas.addEventListener('pointerdown', press)

  let frames = 0
  let since = performance.now()
  if (!prefersReducedMotion())
    inView(canvas, () => {
      waves.forEach((wave) => wave.play())
      const stop = onFrame(() => {
        frames++
        draw()
      })
      return () => {
        stop()
        waves.forEach((wave) => wave.pause())
      }
    }, { amount: 0, once: false, margin: '-64px 0px 0px' }) // The header hides the first 64 px.

  // A slow timer and not a frame loop, so that reading the engine does not keep it awake.
  const read = setInterval(() => {
    const [now, running] = [performance.now(), activity()]
    out.running.textContent = String(running)
    out.loops.textContent = running ? '1' : '0'
    out.time.textContent = frames ? `${((now - since) / frames).toFixed(1)} ms` : 'asleep'
    ;[frames, since] = [0, now]
  }, 400)

  return () => {
    clearInterval(read)
    sizes.disconnect()
    canvas.removeEventListener('pointerdown', press)
  }
}
