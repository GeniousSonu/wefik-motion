/** Colour as people see it: lightness 0 to 1, strength (chroma) from 0 to about 0.37, and hue in degrees. */
export interface Oklch {
  l: number
  c: number
  h: number
}
type Rgb = [number, number, number]

const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const fromLinear = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055)

/** Red, green and blue from 0 to 1. Takes #rgb and #rrggbb; null for anything else. */
export function parseHex(hex: string): Rgb | null {
  const short = /^#?([0-9a-f]{3})$/i.exec(hex.trim())
  const long = short ? [...short[1]].map((digit) => digit + digit).join('') : /^#?([0-9a-f]{6})$/i.exec(hex.trim())?.[1]
  return long ? ([0, 2, 4].map((at) => parseInt(long.slice(at, at + 2), 16) / 255) as Rgb) : null
}

const toHex = (rgb: Rgb) => `#${rgb.map((value) => Math.round(Math.min(Math.max(value, 0), 1) * 255).toString(16).padStart(2, '0')).join('')}`

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = (parseHex(hex) ?? [0, 0, 0]).map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 }
}

function toRgb({ l, c, h }: Oklch): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S].map(fromLinear) as Rgb
}

/** The nearest colour a screen can show. Strength gives way first, so hue and lightness stay as asked. */
export function oklchToHex(colour: Oklch): string {
  const fits = (rgb: Rgb) => rgb.every((value) => value >= -0.001 && value <= 1.001)
  const rgb = toRgb(colour)
  if (fits(rgb)) return toHex(rgb)
  let low = 0
  let high = colour.c
  for (let i = 0; i < 18; i++) {
    const c = (low + high) / 2
    if (fits(toRgb({ ...colour, c }))) low = c
    else high = c
  }
  return toHex(toRgb({ ...colour, c: low }))
}

const luminance = (hex: string) => {
  const [r, g, b] = (parseHex(hex) ?? [0, 0, 0]).map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** The nearest shade of `colour` that reaches `ratio` on `background`, or null when not even black or white does. */
export function nearestPassing(colour: string, background: string, ratio: number): string | null {
  if (contrast(colour, background) >= ratio) return colour
  const from = hexToOklch(colour)
  for (let step = 1; step <= 200; step++) {
    for (const sign of [1, -1]) {
      const l = from.l + (sign * step) / 200
      if (l < 0 || l > 1) continue
      const shade = oklchToHex({ ...from, l })
      if (contrast(shade, background) >= ratio) return shade
    }
  }
  return null
}

const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
const ladder = [0.977, 0.948, 0.897, 0.826, 0.738, 0.65, 0.565, 0.485, 0.408, 0.34, 0.255]

/** An even scale around one colour, which keeps its exact value on the step nearest to it. */
export function palette(hex: string): { step: number; hex: string; oklch: Oklch; own: boolean }[] {
  const base = hexToOklch(hex)
  const at = ladder.reduce((best, l, index) => (Math.abs(l - base.l) < Math.abs(ladder[best] - base.l) ? index : best), 0)
  return steps.map((step, index) => {
    if (index === at) return { step, hex: oklchToHex(base), oklch: base, own: true }
    // The ladder is stretched to pass through the colour, so steps on either side stay in order.
    const end = index < at ? 0 : ladder.length - 1
    const along = (ladder[index] - ladder[at]) / (ladder[end] - ladder[at])
    const l = base.l + (ladder[end] - base.l) * along
    const oklch = { l, c: base.c * (1 - 0.8 * along ** 1.6), h: base.h }
    return { step, hex: oklchToHex(oklch), oklch, own: false }
  })
}
