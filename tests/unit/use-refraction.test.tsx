import { act, render } from '@testing-library/react'
import { useRef } from 'react'
import { renderToString } from 'react-dom/server'
import { useRefraction } from '@/hooks/wefik/use-refraction'
import { REFRACTOR_LIMIT } from '@/lib/wefik/glass'
import { mockMedia } from '../helpers/match-media'

const CHROME = 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
const SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15'
const TRANSPARENCY = '(prefers-reduced-transparency: reduce)'

class ResizeStub {
  static all: ResizeStub[] = []
  disconnect = vi.fn()
  observe = vi.fn()
  constructor(public callback: () => void) {
    ResizeStub.all.push(this)
  }
}
class IntersectionStub {
  static all: IntersectionStub[] = []
  disconnect = vi.fn()
  observe = vi.fn()
  constructor(public callback: (entries: { isIntersecting: boolean }[]) => void) {
    IntersectionStub.all.push(this)
  }
}

let rect = { width: 60, height: 30 }
let toDataURL: ReturnType<typeof vi.spyOn>

function environment({ agent = CHROME, transparency = false, canvas = true } = {}) {
  vi.useFakeTimers()
  ResizeStub.all = []
  IntersectionStub.all = []
  vi.stubGlobal('ResizeObserver', ResizeStub)
  vi.stubGlobal('IntersectionObserver', IntersectionStub)
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(agent)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => rect as DOMRect)
  mockMedia({ [TRANSPARENCY]: transparency })
  toDataURL = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAAA')
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() =>
    canvas
      ? { createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: () => {} }
      : null) as never)
}

function Probe({ radius = 12 }: { radius?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const map = useRefraction(ref, { radius })
  return <div ref={ref} data-testid="probe" data-url={map?.url} />
}

/** Reports every probe as on screen. */
const show = () => act(async () => IntersectionStub.all.forEach((observer) => observer.callback([{ isIntersecting: true }])))
const urls = (container: HTMLElement) => [...container.querySelectorAll('[data-testid=probe]')].map((node) => node.getAttribute('data-url'))

afterEach(() => vi.useRealTimers())

test('server render has no map', async () => {
  environment()
  expect(renderToString(<Probe />)).not.toContain('data-url')
})

test('a supported, visible part gets a map', async () => {
  environment()
  rect = { width: 61, height: 30 }
  const { container } = render(<Probe />)
  expect(urls(container)).toEqual([null])
  await show()
  expect(urls(container)).toEqual(['data:image/png;base64,AAAA'])
})

test.each([
  ['Safari', { agent: SAFARI }, true],
  ['reduced transparency', { transparency: true }, true],
  ['off screen', {}, false],
])('no map for %s', async (_name, options, visible) => {
  environment(options)
  rect = { width: 62, height: 30 }
  const { container } = render(<Probe />)
  if (visible) await show()
  expect(urls(container)).toEqual([null])
})

test('a part measured at zero size gets no map and nothing throws', async () => {
  environment()
  rect = { width: 0, height: 0 }
  const { container } = render(<Probe />)
  await show()
  expect(urls(container)).toEqual([null])
})

test('no canvas means no map and no error', async () => {
  environment({ canvas: false })
  rect = { width: 63, height: 30 }
  const { container } = render(<Probe />)
  await show()
  expect(urls(container)).toEqual([null])
})

test('a resizing part regenerates its map once, after the size settles', async () => {
  environment()
  rect = { width: 64, height: 30 }
  render(<Probe />)
  await show()
  expect(toDataURL).toHaveBeenCalledTimes(1)
  for (let step = 1; step <= 5; step++) {
    rect = { width: 64 + step * 5, height: 30 }
    act(() => ResizeStub.all.forEach((observer) => observer.callback()))
    act(() => void vi.advanceTimersByTime(50))
  }
  expect(toDataURL).toHaveBeenCalledTimes(1)
  act(() => void vi.advanceTimersByTime(120))
  expect(toDataURL).toHaveBeenCalledTimes(2)
})

test('only the budgeted number of parts refract, and slots come back on unmount', async () => {
  environment()
  rect = { width: 65, height: 30 }
  const many = (count: number) => (
    <>
      {Array.from({ length: count }, (_, index) => (
        <Probe key={index} />
      ))}
    </>
  )
  const first = render(many(REFRACTOR_LIMIT + 1))
  await show()
  expect(urls(first.container).filter(Boolean)).toHaveLength(REFRACTOR_LIMIT)
  first.unmount()
  for (let round = 0; round < 20; round++) {
    const loop = render(<Probe />)
    await show()
    loop.unmount()
  }
  const last = render(<Probe />)
  await show()
  expect(urls(last.container)).toEqual(['data:image/png;base64,AAAA'])
})

test('unmounting disconnects the observers', async () => {
  environment()
  rect = { width: 66, height: 30 }
  const { unmount } = render(<Probe />)
  await show()
  unmount()
  expect(ResizeStub.all.every((observer) => observer.disconnect.mock.calls.length > 0)).toBe(true)
})
