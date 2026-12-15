import { act, fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { renderToString } from 'react-dom/server'
import { ImageDissolve, scrollProgress } from '@/components/ui/image-dissolve'
import { mockMedia } from '../helpers/match-media'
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

test('scrollProgress runs from entering to leaving the viewport', () => {
  expect(scrollProgress(800, 400, 800)).toBe(0)
  expect(scrollProgress(-400, 400, 800)).toBe(1)
  expect(scrollProgress(200, 400, 800)).toBe(0.5)
  expect(scrollProgress(2000, 400, 800)).toBe(0)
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
