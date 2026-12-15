/** Colour maths for the colour picker: parsing, writing and the spectrum and grid layouts. */

export type Rgba = { r: number; g: number; b: number; a: number }
export type Hsl = { h: number; s: number; l: number }

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
const byte = (value: number) => Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0')

/** Reads "#abc", "#abcd", "#aabbcc" or "#aabbccdd", with or without the hash. Anything else is not a colour yet. */
export function parseColor(input: string): Rgba | null {
  let digits = input.trim().replace(/^#/, '').toLowerCase()
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(digits)) return null
  if (digits.length <= 4) digits = [...digits].map((digit) => digit + digit).join('')
  const value = (start: number) => parseInt(digits.slice(start, start + 2), 16)
  return { r: value(0), g: value(2), b: value(4), a: digits.length === 8 ? value(6) / 255 : 1 }
}

/** "#rrggbb", or "#rrggbbaa" once the colour is see-through. */
export function toHex({ r, g, b, a }: Rgba): string {
  const alpha = Math.round(clamp(a) * 255)
  return `#${byte(r)}${byte(g)}${byte(b)}${alpha === 255 ? '' : byte(alpha)}`
}

export function rgbToHsl(r: number, g: number, b: number): Hsl {
  const [red, green, blue] = [r, g, b].map((channel) => channel / 255)
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const span = max - min
  const l = (max + min) / 2
  if (!span) return { h: 0, s: 0, l }
  const s = span / (1 - Math.abs(2 * l - 1))
  const sector = max === red ? ((green - blue) / span + 6) % 6 : max === green ? (blue - red) / span + 2 : (red - green) / span + 4
  return { h: sector * 60, s, l }
}

export function hslToRgb(h: number, s: number, l: number): Pick<Rgba, 'r' | 'g' | 'b'> {
  const hue = (((h % 360) + 360) % 360) / 60
  const chroma = (1 - Math.abs(2 * l - 1)) * s
  const x = chroma * (1 - Math.abs((hue % 2) - 1))
  const [r, g, b] = [[chroma, x, 0], [x, chroma, 0], [0, chroma, x], [0, x, chroma], [x, 0, chroma], [chroma, 0, x]][Math.floor(hue) % 6]
  const m = l - chroma / 2
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) }
}

/**
 * The spectrum is one flat picture: hue runs down it (red, yellow, green, cyan, blue, magenta, red)
 * and across it the colour goes from white, through full colour in the middle, to black.
 */
export function spectrumAt(x: number, y: number): Rgba {
  return { ...hslToRgb(clamp(y) * 360, 1, 1 - clamp(x)), a: 1 }
}

/** Where a colour sits on the spectrum. Colours that are not fully saturated land on the nearest point. */
export function spectrumPosition({ r, g, b }: Rgba): { x: number; y: number } {
  const { h, l } = rgbToHsl(r, g, b)
  return { x: 1 - l, y: h / 360 }
}

/** Ten rows of twelve: a row of greys, then nine rows of hues that grow lighter going down. */
export function gridColors(): string[][] {
  const greys = Array.from({ length: 12 }, (_, column) => {
    const grey = Math.round(255 * (1 - column / 11))
    return toHex({ r: grey, g: grey, b: grey, a: 1 })
  })
  const rows = Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 12 }, (_, column) => toHex({ ...hslToRgb(190 + column * 30, 0.9, 0.12 + row * 0.095), a: 1 })),
  )
  return [greys, ...rows]
}

/** How bright a colour looks, from 0 (black) to 1 (white). */
export function luminance({ r, g, b }: { r: number; g: number; b: number; a?: number }): number {
  const [red, green, blue] = [r, g, b].map((channel) => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** Blends two colours. `amount` is the share of `b`, from 0 to 1. */
export function mixColors(a: Rgba, b: Rgba, amount: number): Rgba {
  const mix = (from: number, to: number) => Math.round(from + (to - from) * clamp(amount))
  return { r: mix(a.r, b.r), g: mix(a.g, b.g), b: mix(a.b, b.b), a: 1 }
}

/** The colours the picker panel is painted with, as CSS custom properties. */
export const panelThemes = {
  light: {
    '--cp-bg': '#ffffff',
    '--cp-fg': '#171717',
    '--cp-muted': '#525252',
    '--cp-field': '#f5f5f5',
    '--cp-track': '#f5f5f5',
    '--cp-raised': '#ffffff',
    '--cp-line': '#e5e5e5',
    '--cp-accent': '#2563eb',
  },
  dark: {
    '--cp-bg': '#262626',
    '--cp-fg': '#f5f5f5',
    '--cp-muted': '#bdbdbd',
    '--cp-field': '#171717',
    '--cp-track': '#404040',
    '--cp-raised': '#595959',
    '--cp-line': '#404040',
    '--cp-accent': '#60a5fa',
  },
} as const

/** A full set of panel colours for any surface: text is light on dark surfaces and dark on light ones. */
export function panelTheme(surface: Rgba): { dark: boolean; vars: Record<string, string> } {
  // The crossover where light text and dark text read equally well.
  const dark = luminance(surface) < 0.18
  const ink = parseColor(dark ? '#f5f5f5' : '#171717')!
  const black = { r: 0, g: 0, b: 0, a: 1 }
  const white = { r: 255, g: 255, b: 255, a: 1 }
  const hex = (color: Rgba) => toHex({ ...color, a: 1 })
  return {
    dark,
    vars: {
      '--cp-bg': hex(surface),
      '--cp-fg': hex(ink),
      '--cp-muted': hex(mixColors(ink, surface, 0.35)),
      '--cp-field': hex(mixColors(surface, dark ? white : black, dark ? 0.08 : 0.06)),
      '--cp-track': hex(mixColors(surface, ink, 0.12)),
      '--cp-raised': hex(mixColors(surface, white, dark ? 0.12 : 0.6)),
      '--cp-line': hex(mixColors(surface, ink, 0.18)),
      '--cp-accent': dark ? '#60a5fa' : '#2563eb',
    },
  }
}
