import { act, fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { renderToString } from 'react-dom/server'
import { ImageDissolve, scrollProgress } from '@/components/ui/image-dissolve'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockWebGL } from '../helpers/webgl'

const motion = (reduced = false) => mockMedia({ '(prefers-reduced-motion: reduce)': reduced })
const to = () => screen.getByAltText('A view') as HTMLImageElement
const canvas = () => document.querySelector('canvas')
const tick = () => act(async () => {})
const element = () => <ImageDissolve from="/a.png" to="/b.png" alt="A view" progress={0.25} />

/** Images that load (or fail) as soon as their source is set. */
function mockImages(load = true) {
  vi.stubGlobal(
    'Image',
    class {
      width = 600
      height = 400
      onload?: () => void
      onerror?: () => void
      set src(_: string) {
        queueMicrotask(() => (load ? this.onload?.() : this.onerror?.()))
      }
    },
  )
}

test('scrollProgress runs from entering at the bottom to reaching the top of the view', () => {
  expect(scrollProgress(800, 800)).toBe(0)
  expect(scrollProgress(400, 800)).toBe(0.5)
  expect(scrollProgress(0, 800)).toBe(1)
  expect(scrollProgress(-400, 800)).toBe(1)
  expect(scrollProgress(2000, 800)).toBe(0)
  expect(scrollProgress(100, 0)).toBe(1)
})

test('without WebGL the pictures crossfade', async () => {
  motion()
  mockImages()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  render(element())
  await tick()
  expect(to().style.opacity).toBe('0.25')
  expect(canvas()).toHaveClass('hidden')
})

test('a picture that fails to load leaves the plain images', async () => {
  motion()
  mockImages(false)
  mockWebGL()
  render(element())
  await tick()
  expect(canvas()).toBeNull()
  expect(to()).toBeInTheDocument()
})

test('draws the dissolve once both pictures are ready', async () => {
  motion()
  mockImages()
  const gl = mockWebGL()
  render(element())
  await tick()
  expect(gl.texImage2D).toHaveBeenCalledTimes(2)
  expect(gl.drawArrays).toHaveBeenCalled()
})

test('follows scrolling without blocking it, and stops on unmount', async () => {
  motion()
  mockImages(false)
  const add = vi.spyOn(window, 'addEventListener')
  const remove = vi.spyOn(window, 'removeEventListener')
  vi.stubGlobal('IntersectionObserver', undefined)
  const { unmount } = render(<ImageDissolve from="/a.png" to="/b.png" alt="A view" />)
  await tick()
  await tick()
  const call = add.mock.calls.find(([type]) => type === 'scroll')
  expect(call?.[2]).toEqual({ passive: true })
  fireEvent.scroll(window)
  unmount()
  expect(remove).toHaveBeenCalledWith('scroll', call![1])
})

test('reduced motion and the server show the pictures without scroll effects', () => {
  motion(true)
  mockImages(false)
  render(element())
  expect(to().style.opacity).toBe('1')
  expect(renderToString(element())).toContain('A view')
})

test('passes the ref to the caller and still works', () => {
  motion()
  mockImages(false)
  const ref = createRef<HTMLDivElement>()
  render(<ImageDissolve ref={ref} from="/a.png" to="/b.png" alt="A view" progress={0.5} />)
  expect(ref.current).toBeInstanceOf(HTMLDivElement)
})

test('a picture that fails to load is hidden, and a new one gets another chance', () => {
  motion()
  mockImages(false)
  const { rerender } = render(element())
  fireEvent.error(to())
  expect(to().style.opacity).toBe('0')
  expect(to()).toHaveAccessibleName('A view')
  rerender(<ImageDissolve from="/a.png" to="/c.png" alt="A view" progress={0.25} />)
  expect(to().style.opacity).toBe('0.25')
})

test('inside a scrolling box, it follows that box rather than the page', async () => {
  motion()
  mockImages(false)
  vi.stubGlobal('IntersectionObserver', undefined)
  render(
    <div data-testid="scroller" style={{ overflowY: 'auto' }}>
      <ImageDissolve from="/a.png" to="/b.png" alt="A view" />
    </div>,
  )
  const scroller = screen.getByTestId('scroller')
  Object.defineProperty(scroller, 'clientHeight', { value: 400 })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return (this === scroller ? { top: 100, height: 400 } : { top: 250, height: 200 }) as DOMRect
  })
  await tick()
  fireEvent.scroll(scroller)
  // Enters at the bottom of the box (0) and is done at the top (1): here it is 150px in from the top of a 400px box.
  expect(Number(to().style.opacity)).toBeCloseTo(250 / 400, 3)
  // Scrolling the page instead changes nothing.
  fireEvent.scroll(window)
  expect(Number(to().style.opacity)).toBeCloseTo(250 / 400, 3)
})

test('scrolling past quickly still ends fully dissolved, not stuck part-way', async () => {
  motion()
  mockImages(false)
  const observer = mockObserver()
  render(<ImageDissolve from="/a.png" to="/b.png" alt="A view" />)
  const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 400, height: 200 } as DOMRect)
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
  observer.show(true)
  await tick()
  expect(Number(to().style.opacity)).toBeCloseTo(0.5, 3)
  // A fast scroll carries it far past before any scroll event reaches the listener.
  rect.mockReturnValue({ top: -900, height: 200 } as DOMRect)
  observer.show(false)
  await tick()
  expect(Number(to().style.opacity)).toBe(1)
})
