const trim = (value: number, digits = 4) => String(Number(value.toFixed(digits)))

/** A clamp() that is `min` pixels at `from` and `max` pixels at `to`, in a straight line between. */
export function fluid(min: number, max: number, from: number, to: number, root = 16): string {
  if (to <= from || min === max) return `${trim(max / root)}rem`
  const slope = (max - min) / (to - from)
  const start = min - slope * from
  const [low, high] = [Math.min(min, max), Math.max(min, max)]
  return `clamp(${trim(low / root)}rem, ${trim(start / root)}rem ${slope < 0 ? '-' : '+'} ${trim(Math.abs(slope) * 100)}vw, ${trim(high / root)}rem)`
}

export interface ShadowOptions {
  layers: number
  /** How far it floats above the page, in pixels. */
  height: number
  /** Where the light comes from, in degrees. 0 is straight above. */
  angle: number
  softness: number
  strength: number
  color: string
}

/** Layers that each reach about twice as far as the last, so the shadow is dark at the edge and fades far out. */
export function layeredShadow({ layers, height, angle, softness, strength, color }: ShadowOptions): string {
  const turn = (angle * Math.PI) / 180
  return Array.from({ length: layers }, (_, index) => {
    const reach = height / 2 ** (layers - 1 - index)
    const share = Math.round((strength / layers) * 100)
    return `${trim(-Math.sin(turn) * reach, 1)}px ${trim(Math.cos(turn) * reach, 1)}px ${trim(reach * softness, 1)}px rgb(from ${color} r g b / ${share}%)`
  }).join(',\n    ')
}

/** The same numbers every time for one seed. */
export function seeded(seed: number): () => number {
  let state = (seed * 0x9e3779b1) >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Point = [number, number]
interface Curve {
  a: Point
  b: Point
  to: Point
}

/** A closed, smooth outline in a 100 by 100 box. */
export function blob(seed: number, points: number, wildness: number): { start: Point; curves: Curve[] } {
  const next = seeded(seed)
  const twist = next() * Math.PI * 2
  const ring = Array.from({ length: points }, (_, index): Point => {
    const angle = twist + (index / points) * Math.PI * 2
    const radius = 48 * (1 - next() * wildness)
    return [50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius]
  })
  const at = (index: number) => ring[(index + points) % points]
  // Handles that give a near circle when nothing is pushed in.
  const pull = (4 / 3) * Math.tan(Math.PI / (2 * points)) / (2 * Math.sin((Math.PI * 2) / points))
  const curves = ring.map((from, index): Curve => {
    const [before, to, after] = [at(index - 1), at(index + 1), at(index + 2)]
    return { a: [from[0] + (to[0] - before[0]) * pull, from[1] + (to[1] - before[1]) * pull], b: [to[0] - (after[0] - from[0]) * pull, to[1] - (after[1] - from[1]) * pull], to }
  })
  return { start: ring[0], curves }
}

const pair = ([x, y]: Point, unit = '') => `${trim(x, 1)}${unit} ${trim(y, 1)}${unit}`
export const blobPath = ({ start, curves }: ReturnType<typeof blob>) => `M${pair(start)} ${curves.map(({ a, b, to }) => `C${pair(a)} ${pair(b)} ${pair(to)}`).join(' ')}Z`
export const blobShape = ({ start, curves }: ReturnType<typeof blob>) => `shape(from ${pair(start, '%')}, ${curves.map(({ a, b, to }) => `curve to ${pair(to, '%')} with ${pair(a, '%')} / ${pair(b, '%')}`).join(', ')}, close)`
