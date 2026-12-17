/** Pure helpers for sliders: values, steps and positions along a track. */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** How many digits follow the decimal point, so 0.1 steps do not add up to 0.30000000000000004. */
export function decimals(value: number): number {
  const text = String(value)
  const dot = text.indexOf('.')
  return dot < 0 ? 0 : text.length - dot - 1
}

/** The nearest allowed value: a whole number of steps from `min`, never outside the range. */
export function snapTo(value: number, min: number, max: number, step: number): number {
  if (!Number.isFinite(value) || !(max > min)) return min
  const size = step > 0 ? step : 1
  const snapped = min + Math.round((value - min) / size) * size
  return clamp(Number(snapped.toFixed(Math.max(decimals(size), decimals(min)))), min, max)
}

/** Where a value sits along the range, 0 to 1. Bad or empty ranges give 0, never NaN. */
export function toFraction(value: number, min: number, max: number): number {
  if (!Number.isFinite(value + min + max) || !(max > min)) return 0
  return clamp((value - min) / (max - min), 0, 1)
}

/** The value at a position along the range, snapped to the step. */
export function fromFraction(fraction: number, min: number, max: number, step: number): number {
  return snapTo(min + clamp(fraction, 0, 1) * (max - min), min, max, step)
}

/** A steady 0..1 number for each bar, the same every time for a given seed. */
export function seededNoise(count: number, seed = 1): number[] {
  let state = seed >>> 0 || 1
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Array.from({ length: Math.max(0, Math.floor(count)) }, next)
}

/** The colours a slider lets you set. Anything left out keeps the slider's own light and dark colours. */
export type RangeColors = {
  /** The colour of the filled part, the ring and the lit parts. */
  accent?: string
  /** The colour of the empty part. */
  trackColor?: string
  /** The colour of the handle. */
  thumbColor?: string
}

/** CSS variables for the colours that were set: `--a` accent, `--t` track, `--k` thumb. */
export function colorVars({ accent, trackColor, thumbColor }: RangeColors): Record<string, string> {
  const vars: Record<string, string> = {}
  if (accent) vars['--a'] = accent
  if (trackColor) vars['--t'] = trackColor
  if (thumbColor) vars['--k'] = thumbColor
  return vars
}

/** A number as it is shown: rounded to `decimals`, with a prefix and a unit around it. */
export function formatValue(value: number, { decimals = 0, prefix = '', unit = '' }: { decimals?: number; prefix?: string; unit?: string } = {}): string {
  return `${prefix}${value.toFixed(Math.max(0, Math.min(6, Math.floor(decimals))))}${unit}`
}
