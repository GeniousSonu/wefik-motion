/** Replaces requestAnimationFrame so a test decides when frames happen. */
export function mockRaf() {
  let next = 1
  const queue = new Map<number, FrameRequestCallback>()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    queue.set(next, callback)
    return next++
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => queue.delete(id))
  return {
    pending: () => queue.size,
    frame(time: number) {
      const due = [...queue.values()]
      queue.clear()
      due.forEach((callback) => callback(time))
    },
  }
}
