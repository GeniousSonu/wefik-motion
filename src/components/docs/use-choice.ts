import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
// Stands in where the browser blocks storage, so a choice still holds for this visit.
const memory = new Map<string, string>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** A choice between a few options that every block on the site shares and that is remembered. The first one is the default. */
export function useChoice<Option extends string>(key: string, options: readonly Option[]): [Option, (next: Option) => void] {
  const read = () => {
    let stored: string | null | undefined
    try {
      stored = localStorage.getItem(key)
    } catch {
      stored = memory.get(key)
    }
    return options.find((option) => option === stored) ?? options[0]
  }
  // The server cannot know what was chosen, so it always sends the first.
  const value = useSyncExternalStore(subscribe, read, () => options[0])
  const choose = (next: Option) => {
    try {
      localStorage.setItem(key, next)
    } catch {
      memory.set(key, next)
    }
    listeners.forEach((listener) => listener())
  }
  return [value, choose]
}
