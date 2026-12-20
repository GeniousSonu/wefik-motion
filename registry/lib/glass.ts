/** Optics for liquid glass: a displacement map for small parts, a support check, and a cap on how many refract at once. */

export interface GlassShape {
  width: number
  height: number
  /** Corner radius in pixels. Clamped to half the shorter side, so a large value makes a pill. */
  radius: number
  /** Thickness of the curved rim, as a fraction of the shorter side. */
  bevel?: number
  /** Strength of the bend. Zero leaves the backdrop untouched. */
  refraction?: number
}

/** The map is sampled down to this many pixels on its longer side. */
export const MAX_MAP_SIZE = 160
/** Parts longer than this do not refract; they stay lite glass. Big enough for a card; a full-width panel stays frosted. */
export const MAX_REFRACT_SIZE = 420
/** How many distinct shapes keep a cached map. The oldest is dropped first. */
export const MAP_CACHE_LIMIT = 64
/** How many parts may refract at once. */
export const REFRACTOR_LIMIT = 12

const INDEX_OF_GLASS = 1.48
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

/** Offsets for every pixel of a rounded rectangle: R and G hold x and y around 128, B is 128, A is 255. */
export function glassField({ width, height, radius, bevel = 0.16, refraction = 1.15 }: GlassShape) {
  const factor = Math.min(1, MAX_MAP_SIZE / Math.max(width, height))
  const w = Math.max(2, Math.round(width * factor))
  const h = Math.max(2, Math.round(height * factor))
  const pixels = new Uint8ClampedArray(w * h * 4)
  const corner = clamp(radius, 1, Math.min(width, height) / 2)
  const rim = Math.max(1.5, Math.min(width, height) * clamp(bevel, 0.01, 0.49))
  const extent = Math.max(1, (rim * 2.4 + Math.max(width, height) * 0.025) * refraction)

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = ((x + 0.5) / w) * width - width / 2
      const py = ((y + 0.5) / h) * height - height / 2
      // Signed distance to a rounded rectangle, then the outward normal.
      const qx = Math.abs(px) - width / 2 + corner
      const qy = Math.abs(py) - height / 2 + corner
      const ax = Math.max(qx, 0)
      const ay = Math.max(qy, 0)
      const length = Math.hypot(ax, ay)
      const inside = corner - (length + Math.min(Math.max(qx, qy), 0))
      const nx = Math.sign(px) * (length ? ax / length : Number(qx > qy))
      const ny = Math.sign(py) * (length ? ay / length : Number(qy >= qx))
      // Snell's law at the curved rim: the steeper the surface, the harder the bend.
      const curve = clamp(1 - inside / rim, 0, 1)
      const incident = Math.asin(Math.min(curve, 0.997))
      const bend = Math.tan(incident - Math.asin(Math.sin(incident) / INDEX_OF_GLASS)) * rim * refraction
      const dx = -nx * bend - px * 0.04 * refraction
      const dy = -ny * bend - py * 0.04 * refraction
      const at = 4 * (y * w + x)
      pixels[at] = 128 + (127 * dx) / extent
      pixels[at + 1] = 128 + (127 * dy) / extent
      pixels[at + 2] = 128
      pixels[at + 3] = 255
    }
  }
  return { width: w, height: h, pixels, scale: 2 * extent }
}

/** A displacement map and the size, in CSS pixels, it covers. */
export interface GlassMap {
  url: string
  scale: number
  width: number
  height: number
}

const maps = new Map<string, GlassMap | null>()

/** A PNG data URL of the displacement map, built once per distinct shape. Null when the part is too big, or canvas is missing. */
export function glassMap(shape: GlassShape): GlassMap | null {
  const { width, height } = shape
  if (!(width > 0 && height > 0) || !Number.isFinite(width + height)) return null
  if (Math.max(width, height) > MAX_REFRACT_SIZE) return null
  if (typeof document === 'undefined') return null

  const key = [Math.round(width), Math.round(height), Math.round(shape.radius), shape.bevel, shape.refraction].join('|')
  if (maps.has(key)) return maps.get(key)!

  const field = glassField({ ...shape, width: Math.round(width), height: Math.round(height) })
  const canvas = document.createElement('canvas')
  canvas.width = field.width
  canvas.height = field.height
  const context = canvas.getContext('2d')
  let result: GlassMap | null = null
  if (context) {
    const image = context.createImageData(field.width, field.height)
    image.data.set(field.pixels)
    context.putImageData(image, 0, 0)
    result = { url: canvas.toDataURL(), scale: field.scale, width: Math.round(width), height: Math.round(height) }
  }
  if (maps.size >= MAP_CACHE_LIMIT) maps.delete(maps.keys().next().value!)
  maps.set(key, result)
  return result
}

/** Chromium-based browsers only: Safari and Firefox ignore url() filters in backdrop-filter. */
export function supportsRefraction(userAgent: string): boolean {
  return /\b(?:Chrome|Chromium)\//.test(userAgent) && !/CriOS|FxiOS|Firefox/.test(userAgent)
}

let held = 0

/** Takes one of the limited refraction slots. Returns how to give it back, or null when none are left. */
export function acquireRefractor(): (() => void) | null {
  if (held >= REFRACTOR_LIMIT) return null
  held++
  let released = false
  return () => {
    if (released) return
    released = true
    held--
  }
}
