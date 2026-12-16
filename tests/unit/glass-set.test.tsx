import { act, render } from '@testing-library/react'
import { GlassButton } from '@/components/ui/glass-button'
import { GlassCard } from '@/components/ui/glass-card'
import { GlassSegmented } from '@/components/ui/glass-segmented'
import { GlassSlider } from '@/components/ui/glass-slider'
import { GlassSwitch } from '@/components/ui/glass-switch'
import { REFRACTOR_LIMIT } from '@/lib/wefik/glass'
import { mockMedia } from '../helpers/match-media'

const CHROME = 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

class ObserverStub {
  static resize: ObserverStub[] = []
  static intersect: ObserverStub[] = []
  disconnect = vi.fn()
  observe = vi.fn()
  constructor(public callback: (entries?: { isIntersecting: boolean }[]) => void) {}
}
class ResizeStub extends ObserverStub {
  constructor(callback: () => void) {
    super(callback)
    ObserverStub.resize.push(this)
  }
}
class IntersectionStub extends ObserverStub {
  constructor(callback: (entries?: { isIntersecting: boolean }[]) => void) {
    super(callback)
    ObserverStub.intersect.push(this)
  }
}

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
]

function Screen() {
  return (
    <>
      {Array.from({ length: 6 }, (_, index) => (
        <GlassCard key={`c${index}`} header="Card">
          <GlassSlider aria-label={`Slider ${index}`} />
          <GlassSwitch aria-label={`Switch ${index}`} />
          <GlassSegmented label={`Segmented ${index}`} options={options} />
          <GlassButton>Button</GlassButton>
        </GlassCard>
      ))}
    </>
  )
}

test('a screen of 30 controls does no idle work and refracts only within the budget', async () => {
  vi.useFakeTimers()
  ObserverStub.resize = []
  ObserverStub.intersect = []
  mockMedia({ '(prefers-reduced-motion: reduce)': false })
  vi.stubGlobal('ResizeObserver', ResizeStub)
  vi.stubGlobal('IntersectionObserver', IntersectionStub)
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(CHROME)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 36, height: 28 } as DOMRect)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAAA')
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => ({
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: () => {},
  })) as never)
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  const windowListeners = vi.spyOn(window, 'addEventListener')
  const documentListeners = vi.spyOn(document, 'addEventListener')

  const first = render(<Screen />)
  await act(async () => ObserverStub.intersect.forEach((observer) => observer.callback([{ isIntersecting: true }])))
  await act(async () => void vi.advanceTimersByTime(1000))

  const refracting = first.container.querySelectorAll('[data-glass="refract"]')
  expect(refracting.length).toBeGreaterThan(0)
  expect(refracting.length).toBeLessThanOrEqual(REFRACTOR_LIMIT)
  expect(first.container.querySelectorAll('[data-glass="lite"]').length).toBeGreaterThan(0)
  expect(frames).not.toHaveBeenCalled()
  expect(windowListeners.mock.calls.filter(([type]) => type === 'scroll')).toEqual([])
  expect(documentListeners.mock.calls.filter(([type]) => type === 'scroll')).toEqual([])

  first.unmount()
  const again = render(<GlassSlider aria-label="Fresh" />)
  await act(async () => ObserverStub.intersect.forEach((observer) => observer.callback([{ isIntersecting: true }])))
  expect(again.container.querySelector('[data-glass="refract"]')).not.toBeNull()
  vi.useRealTimers()
})
