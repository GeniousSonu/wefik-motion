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
