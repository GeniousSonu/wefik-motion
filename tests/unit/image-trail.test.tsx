import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { ImageTrail, shouldSpawn } from '@/components/ui/image-trail'
import { mockMedia } from '../helpers/match-media'

const mouse = (fine = true) => mockMedia({ '(hover: hover) and (pointer: fine)': fine, '(prefers-reduced-motion: reduce)': false })
const images = ['/a.png', '/b.png']
const area = () => screen.getByTestId('area')
const pictures = () => [...document.querySelectorAll('img')]
const move = (x: number) => fireEvent.pointerMove(area(), { clientX: x, clientY: 0 })

afterEach(() => vi.useRealTimers())

test('shouldSpawn waits for the spacing', () => {
  expect(shouldSpawn(null, { x: 0, y: 0 }, 80)).toBe(true)
  expect(shouldSpawn({ x: 0, y: 0 }, { x: 79, y: 0 }, 80)).toBe(false)
  expect(shouldSpawn({ x: 0, y: 0 }, { x: 80, y: 0 }, 80)).toBe(true)
})

test('leaves decorative pictures that expire, never more than max', () => {
  vi.useFakeTimers()
  mouse()
  render(<ImageTrail data-testid="area" images={images} max={3} lifetime={500} />)
  for (let i = 0; i < 6; i++) move(i * 100)
  expect(pictures()).toHaveLength(3)
  expect(pictures().every((image) => image.getAttribute('alt') === '')).toBe(true)
  act(() => vi.advanceTimersByTime(600))
  expect(pictures()).toHaveLength(0)
})

test('a broken picture is hidden rather than shown as broken', () => {
  mouse()
  render(<ImageTrail data-testid="area" images={images} />)
  move(0)
  fireEvent.error(pictures()[0])
  expect(pictures()[0].style.display).toBe('none')
})

test('no images spawns nothing', () => {
  mouse()
  render(<ImageTrail data-testid="area" images={[]} />)
  move(0)
  expect(pictures()).toHaveLength(0)
})

test('touch shows a still arrangement', () => {
  mouse(false)
  render(<ImageTrail data-testid="area" images={images} />)
  move(0)
  expect(pictures()).toHaveLength(2)
})

test('unmount clears its timers, and the server renders the content', () => {
  vi.useFakeTimers()
  mouse()
  const { unmount } = render(<ImageTrail data-testid="area" images={images} />)
  move(0)
  unmount()
  expect(vi.getTimerCount()).toBe(0)
  expect(renderToString(<ImageTrail images={images}>Hi</ImageTrail>)).toContain('Hi')
})

test('the still arrangement stays behind the content', () => {
  mouse(false)
  render(<ImageTrail data-testid="area" images={images}>Read me</ImageTrail>)
  expect(pictures().every((image) => image.classList.contains('-z-10'))).toBe(true)
})
