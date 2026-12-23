import { Cam, fit, mk, proj, type Camera, type Mount } from '@/lib/wefik/iso'

/** The drawing area is 400 x 320. Nothing comes nearer to its edge than this, so nothing is ever cut off. */
const EDGE = 12

/** A camera at the largest scale that keeps every one of these [x, y, z] points inside the drawing area. */
export function snug(points: [number, number, number][]): Camera {
  const C = Cam(45, 0.5, 1)
  const at = points.map((point) => proj(C)(...point))
  const [wide, high] = [0, 1].map((axis) => Math.max(...at.map((p) => p[axis])) - Math.min(...at.map((p) => p[axis])))
  C.S = Math.min((400 - EDGE * 2) / wide, (320 - EDGE * 2) / high)
  fit(C, points, 200, 160)
  return C
}

/** How strongly a line shows against black, from 0 to 1, by the classes the drawings use. */
const strength = (list: DOMTokenList) => (list.contains('hi') ? 1 : list.contains('lo') ? 0.28 : list.contains('sil') ? 0.62 : 0.48)

/**
 * Draws a line figure on a canvas. The figure still builds its SVG, but off the page, where changing a shape
 * costs no layout; in the page every frame would. For the dark stage only: its colours are fixed.
 */
export const onCanvas =
  (mount: Mount): Mount =>
  ({ stage, svg, read }, value) => {
    const shapes = mk('svg', null)
    const canvas = document.createElement('canvas')
    canvas.className = 'pointer-events-none absolute inset-0 size-full'
    svg.after(canvas)
    const pen = canvas.getContext?.('2d')
    const shown = new Map<Element, number>()
    let width = 0
    let height = 0

    // The label is only there to be read aloud. Writing the same words again would still lay the page out, so that is left out.
    const label = Object.create(read, {
      textContent: {
        get: () => read.textContent,
        set: (text: string) => {
          if (text !== read.textContent) read.textContent = text
        },
      },
    }) as HTMLElement
    const figure = mount({ stage, svg: shapes, read: label }, value)
    const tick = stage.tick

    /** Returns whether a line is still brightening or fading. */
    function paint(delta: number) {
      if (!pen || !width) return false
      const scale = Math.min(width / 400, height / 320)
      const ratio = Math.min(devicePixelRatio, 2)
      pen.setTransform(1, 0, 0, 1, 0, 0)
      pen.clearRect(0, 0, canvas.width, canvas.height)
      pen.setTransform(scale * ratio, 0, 0, scale * ratio, (width * ratio - 400 * scale * ratio) / 2, (height * ratio - 320 * scale * ratio) / 2)
      pen.lineWidth = 1.1 / scale
      pen.lineJoin = pen.lineCap = 'round'
      pen.fillStyle = '#000'
      let changing = false
      const walk = (node: Element) => {
        if ((node as SVGElement).style.display === 'none') return
        const d = node.getAttribute('d')
        if (d) {
          const goal = strength(node.classList)
          const now = shown.get(node) ?? goal
          const next = Math.abs(goal - now) < 0.02 ? goal : now + (goal - now) * Math.min(1, delta * 12)
          if (next !== goal) changing = true
          shown.set(node, next)
          const path = new Path2D(d)
          if (!node.classList.contains('nf')) pen.fill(path)
          if (!node.classList.contains('fo')) {
            const grey = Math.round(250 * next)
            pen.strokeStyle = `rgb(${grey} ${grey} ${grey})`
            pen.stroke(path)
          }
        }
        for (const child of node.children) walk(child)
      }
      walk(shapes)
      return changing
    }
    if (tick)
      stage.tick = (delta, now) => {
        const moving = tick(delta, now)
        return paint(delta) || moving
      }

    // The size arrives with the first observation, so nothing here has to ask for it.
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(([{ contentRect }]) => {
      ;({ width, height } = contentRect)
      const ratio = Math.min(devicePixelRatio, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      stage.tick?.(0, performance.now())
    })
    sizes?.observe(canvas)

    return {
      set: figure.set,
      destroy: () => {
        sizes?.disconnect()
        figure.destroy()
        canvas.remove()
      },
    }
  }
