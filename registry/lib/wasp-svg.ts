/** WASP for SVG: lines that draw themselves, things that travel along them, and icons that turn into each other. */
import { animate, mix, onRevert, stagger as spread, toEase, toTargets, type Playable, type Target, type TweenOptions } from '@/lib/wefik/wasp'

/** Draws outlines from start to finish. `from` and `to` are parts of the line, so { from: 1, to: 0 } rubs it out. */
export function draw(target: Target, { from = 0, to = 1, ...options }: TweenOptions & { from?: number; to?: number } = {}): Playable {
  const lines = toTargets(target).flatMap((item) => ('getTotalLength' in item ? (item as SVGGeometryElement) : item instanceof Element ? [...item.querySelectorAll<SVGGeometryElement>('path, line, polyline, polygon, circle, ellipse, rect')] : []))
  // A length of 1 for every line makes the sums the same whatever its real size, or how it is scaled.
  const before = lines.map((line) => line.getAttribute('pathLength'))
  lines.forEach((line) => line.setAttribute('pathLength', '1'))
  onRevert(() =>
    lines.forEach((line, index) => {
      const length = before[index]
      if (length === null) line.removeAttribute('pathLength')
      else line.setAttribute('pathLength', length)
    }),
  )
  return animate(lines, { strokeDasharray: ['1 1', '1 1'], strokeDashoffset: [String(1 - from), String(1 - to)] }, { duration: 1.4, ease: 'inOut', ...options })
}

/** Moves an element along a path. The element is placed by its middle and, unless told otherwise, turns with the line. */
export function travel(target: Target, path: Target, { rotate = true, ...options }: TweenOptions & { rotate?: boolean } = {}): Playable {
  const line = toTargets(path)[0] as SVGGeometryElement
  const items = toTargets(target) as HTMLElement[]
  const length = line.getTotalLength()
  const along = items.map(() => ({ at: 0 }))
  const each = typeof options.stagger === 'number' ? spread(options.stagger) : options.stagger
  const ease = options.ease ?? 'inOutSine'
  // Points read once and kept: asking the browser for one on every frame is the slow part.
  const points = Array.from({ length: 201 }, (_, index) => line.getPointAtLength((index / 200) * length))
  const before = items.map((item) => item.getAttribute('transform'))
  const place = () =>
    items.forEach((item, index) => {
      const at = Math.min(Math.max(along[index].at, 0), 1) * 200
      const [a, b] = [points[Math.min(Math.floor(at), 199)], points[Math.min(Math.floor(at), 199) + 1]]
      const part = at - Math.min(Math.floor(at), 199)
      const angle = rotate ? (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI : 0
      const [x, y] = [a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part]
      if (item instanceof SVGElement) item.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`)
      else item.style.transform = `translate(-50%, -50%) translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${angle.toFixed(1)}deg)`
    })
  place()
  onRevert(() => items.forEach((item, index) => (before[index] === null ? item.removeAttribute('transform') : item.setAttribute('transform', before[index]))))
  return animate(along, { at: [0, 1] }, { duration: 3, ...options, ease, stagger: each, onUpdate: (progress) => (place(), options.onUpdate?.(progress)) })
}

/** The points and letters of a path, to see whether two can be blended. */
const shape = (d: string) => d.replace(/-?\d*\.?\d+(?:e-?\d+)?/gi, '#').replace(/[\s,]+/g, ' ')
export const canMorph = (from: string, to: string) => shape(from) === shape(to)

/** Turns one path into another. They need the same commands in the same order, as two states of one icon have; if not, it says so. */
export function morph(target: Target, to: string, options: TweenOptions = {}): Playable {
  const path = toTargets(target)[0] as SVGPathElement
  const from = path.getAttribute('d') ?? ''
  if (!canMorph(from, to)) throw new Error('WASP morph: the two paths need the same commands in the same order')
  const tidy = (d: string) => d.replace(/,/g, ' ').replace(/\s+/g, ' ')
  const between = mix(tidy(from), tidy(to))
  const ease = toEase(options.ease ?? 'inOut')
  onRevert(() => path.setAttribute('d', from))
  const progress = { at: 0 }
  return animate(progress, { at: [0, 1] }, { duration: 0.45, ...options, ease, onUpdate: (value) => (path.setAttribute('d', between(progress.at)), options.onUpdate?.(value)) })
}
