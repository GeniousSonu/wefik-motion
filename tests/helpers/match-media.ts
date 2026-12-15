/** Replaces window.matchMedia with one whose answers a test can change. */
export function mockMedia(matches: Record<string, boolean>) {
  const state = { ...matches }
  const listeners = new Map<string, Set<() => void>>()

  vi.stubGlobal('matchMedia', (query: string) => {
    const set = listeners.get(query) ?? new Set<() => void>()
    listeners.set(query, set)
    return {
      media: query,
      get matches() {
        return state[query] ?? false
      },
      addEventListener: (_: 'change', listener: () => void) => set.add(listener),
      removeEventListener: (_: 'change', listener: () => void) => set.delete(listener),
    }
  })

  return {
    set(query: string, value: boolean) {
      state[query] = value
      listeners.get(query)?.forEach((listener) => listener())
    },
    listenerCount: (query: string) => listeners.get(query)?.size ?? 0,
  }
}
