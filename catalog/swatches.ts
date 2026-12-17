/** Presets for the playground's track and handle colour controls. "auto" leaves the slider's own light and dark colours. */
export const trackTones = {
  auto: undefined,
  zinc: '#71717a',
  slate: '#64748b',
  lime: '#84cc16',
  sky: '#38bdf8',
  rose: '#fb7185',
  amber: '#fbbf24',
  violet: '#a78bfa',
} as const

export const thumbTones = {
  auto: undefined,
  white: '#ffffff',
  black: '#09090b',
  lime: '#84cc16',
  sky: '#38bdf8',
  rose: '#fb7185',
  amber: '#fbbf24',
  violet: '#a78bfa',
} as const

export type TrackTone = keyof typeof trackTones
export type ThumbTone = keyof typeof thumbTones
