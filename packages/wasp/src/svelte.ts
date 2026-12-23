import type { Scope } from '@/lib/wefik/wasp'
import { play, type PresetName, type PresetOptions } from '@/lib/wefik/wasp-presets'

type Value = PresetName | ({ preset: PresetName } & PresetOptions)

/** A Svelte action: <h1 use:wasp={'rise-up'}> or <h1 use:wasp={{ preset: 'rise-up', duration: 0.8 }}> */
export function wasp(node: HTMLElement, value: Value): { update: (value: Value) => void; destroy: () => void } {
  let live: Scope | null = null
  const start = (next: Value) => {
    live?.revert()
    const { preset, ...options } = typeof next === 'string' ? { preset: next } : next
    live = play(node, preset, options)
  }
  start(value)
  return { update: start, destroy: () => live?.revert() }
}
