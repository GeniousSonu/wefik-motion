import { act, render, renderHook } from '@testing-library/react'
import { useRef } from 'react'
import { useNearOnce, useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { mockRaf } from '../helpers/raf'

const setHidden = (hidden: boolean) => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden)
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
}

test('requests no frame while inactive', () => {
  const raf = mockRaf()
  renderHook(() => useRafLoop(() => {}, false))
  expect(raf.pending()).toBe(0)
})

test('runs with a capped delta and cancels on unmount', () => {
  const raf = mockRaf()
  const callback = vi.fn()
  const { unmount } = renderHook(() => useRafLoop(callback, true))
  raf.frame(1000)
  raf.frame(1016)
  raf.frame(5000)
  expect(callback.mock.calls.map((call) => call[1])).toEqual([0, 16, 64])
  unmount()
  expect(raf.pending()).toBe(0)
})

test('pauses while the tab is hidden and resumes', () => {
  const raf = mockRaf()
  renderHook(() => useRafLoop(() => {}, true))
  setHidden(true)
  expect(raf.pending()).toBe(0)
  setHidden(false)
  expect(raf.pending()).toBe(1)
})

function Probe() {
  const ref = useRef<HTMLDivElement>(null)
  return <div ref={ref}>{String(useOnScreen(ref))}</div>
}

test('follows the intersection observer and disconnects', () => {
  let report: (visible: boolean) => void = () => {}
  const disconnect = vi.fn()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        report = (visible) => callback([{ isIntersecting: visible }])
      }
      observe() {}
      disconnect = disconnect
    },
  )
  const { container, unmount } = render(<Probe />)
  expect(container).toHaveTextContent('false')
  act(() => report(true))
  expect(container).toHaveTextContent('true')
  unmount()
  expect(disconnect).toHaveBeenCalled()
})

test('counts as on screen where the observer is missing', async () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const { container } = render(<Probe />)
  await act(async () => {})
  expect(container).toHaveTextContent('true')
})

function stubObserver() {
  const seen: { margin?: string; report: (visible: boolean) => void; disconnect: ReturnType<typeof vi.fn> }[] = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      entry = { margin: undefined as string | undefined, report: (visible: boolean): void => void visible, disconnect: vi.fn() }
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void, options?: { rootMargin?: string }) {
        this.entry.margin = options?.rootMargin
        this.entry.report = (visible) => callback([{ isIntersecting: visible }])
        seen.push(this.entry)
      }
      observe() {}
      disconnect = () => this.entry.disconnect()
    },
  )
  return seen
}

test('passes its margin to the observer', () => {
  const seen = stubObserver()
  function Margin() {
    const ref = useRef<HTMLDivElement>(null)
    return <div ref={ref}>{String(useOnScreen(ref, { margin: '300px 0px' }))}</div>
  }
  render(<Margin />)
  expect(seen[0].margin).toBe('300px 0px')
})

test('counts as off screen while the tab is hidden, when asked to', () => {
  const seen = stubObserver()
  function Paused() {
    const ref = useRef<HTMLDivElement>(null)
    return <div ref={ref}>{String(useOnScreen(ref, { pauseWhenHidden: true }))}</div>
  }
  const { container } = render(<Paused />)
  act(() => seen[0].report(true))
  expect(container).toHaveTextContent('true')
  setHidden(true)
  expect(container).toHaveTextContent('false')
  setHidden(false)
  expect(container).toHaveTextContent('true')
})

test('useNearOnce turns true once, then stops observing', () => {
  const seen = stubObserver()
  function Near() {
    const ref = useRef<HTMLDivElement>(null)
    return <div ref={ref}>{String(useNearOnce(ref, '500px 0px'))}</div>
  }
  const { container } = render(<Near />)
  expect(seen[0].margin).toBe('500px 0px')
  expect(container).toHaveTextContent('false')
  act(() => seen[0].report(false))
  expect(container).toHaveTextContent('false')
  act(() => seen[0].report(true))
  expect(container).toHaveTextContent('true')
  expect(seen[0].disconnect).toHaveBeenCalled()
  act(() => seen[0].report(false))
  expect(container).toHaveTextContent('true')
})
