import { act } from '@testing-library/react'

/** An IntersectionObserver the test controls. */
export function mockObserver() {
  const callbacks = new Set<(entries: { isIntersecting: boolean; target?: Element }[]) => void>()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {
        callbacks.add(callback)
      }
      observe() {}
      unobserve() {}
      disconnect() {
        callbacks.delete(this.callback)
      }
    },
  )
  return {
    show: (visible = true, target?: Element) => act(() => callbacks.forEach((callback) => callback([{ isIntersecting: visible, target }]))),
    count: () => callbacks.size,
  }
}
