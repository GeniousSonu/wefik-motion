import type { Control } from '@/catalog/types'

/** The backdrop every preview sits on: plain white in the light theme, black in the dark one. */
export const stageBackground = 'bg-code'

/** Settings from outside the page (a message or the address): only declared controls, of the right type. */
export function pickValues(controls: Control[], input: unknown): Record<string, unknown> {
  const given = (input ?? {}) as Record<string, unknown>
  return Object.fromEntries(
    controls.map((control) => [control.prop, typeof given[control.prop] === typeof control.default ? given[control.prop] : control.default]),
  )
}
