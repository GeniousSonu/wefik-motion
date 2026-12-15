import type { Control } from '@/catalog/types'

export const backgrounds = {
  grid: 'bg-code bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:24px_24px]',
  // The dark and light stages also set the theme for the component inside, whatever the site's theme is.
  dark: 'dark bg-[#0a0a0a] text-[#f5f5f5]',
  light: 'light bg-[#f9f9f9] text-[#141414]',
}
export type Background = keyof typeof backgrounds

export const isBackground = (value: unknown): value is Background => typeof value === 'string' && Object.hasOwn(backgrounds, value)

/** Settings from outside the page (a message or the address): only declared controls, of the right type. */
export function pickValues(controls: Control[], input: unknown): Record<string, unknown> {
  const given = (input ?? {}) as Record<string, unknown>
  return Object.fromEntries(
    controls.map((control) => [control.prop, typeof given[control.prop] === typeof control.default ? given[control.prop] : control.default]),
  )
}
