import { act, render, renderHook } from '@testing-library/react'
import { useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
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
