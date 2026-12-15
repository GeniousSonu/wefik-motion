export interface Hsv {
  h: number
  s: number
  v: number
}

/** Accepts "#abc", "abc", "#aabbcc" or "aabbcc"; anything else is not a color yet. */
export function parseHex(input: string): string | null {
  const digits = input.trim().replace(/^#/, '').toLowerCase()
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(digits)) return null
  return `#${digits.length === 3 ? [...digits].map((digit) => digit + digit).join('') : digits}`
}

export function hexToHsv(hex: string): Hsv {
  const value = parseInt((parseHex(hex) ?? '#000000').slice(1), 16)
  const [r, g, b] = [value >> 16, (value >> 8) & 255, value & 255].map((channel) => channel / 255)
  const max = Math.max(r, g, b)
  const span = max - Math.min(r, g, b)
  const sector = !span ? 0 : max === r ? ((g - b) / span + 6) % 6 : max === g ? (b - r) / span + 2 : (r - g) / span + 4
  return { h: sector * 60, s: max ? span / max : 0, v: max }
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6
    return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))))
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`
}
