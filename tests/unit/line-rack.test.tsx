import { act, fireEvent, render, screen } from '@testing-library/react'
import { LineRack } from '@/components/ui/line-rack'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockRaf } from '../helpers/raf'

const REDUCE = '(prefers-reduced-motion: reduce)'
const rack = () => screen.getByRole('group', { name: /component rack/i })
const readout = () => screen.getByRole('status')

afterEach(() => vi.useRealTimers())

test('rests on "rest" and draws six tiles', () => {
  mockMedia({ [REDUCE]: false })
  const { container } = render(<LineRack autoplay={false} />)
  expect(readout()).toHaveTextContent('rest')
  expect(container.querySelectorAll('[data-tile]')).toHaveLength(6)
})

test('arrow keys pick tiles from front to back and Escape returns to rest', () => {
  mockMedia({ [REDUCE]: false })
  render(<LineRack autoplay={false} />)
  fireEvent.keyDown(rack(), { key: 'ArrowRight' })
  expect(readout()).toHaveTextContent('Button')
  fireEvent.keyDown(rack(), { key: 'ArrowRight' })
  expect(readout()).toHaveTextContent('Switch')
  fireEvent.keyDown(rack(), { key: 'End' })
  expect(readout()).toHaveTextContent('Chart')
  fireEvent.keyDown(rack(), { key: 'Escape' })
  expect(readout()).toHaveTextContent('rest')
})

test('with reduced motion a pick lands at once, without a frame', () => {
  mockMedia({ [REDUCE]: true })
  const raf = mockRaf()
  const { container } = render(<LineRack autoplay={false} />)
  const front = () => container.querySelector('[data-tile="5"] path')!.getAttribute('d')
  const before = front()
  fireEvent.keyDown(rack(), { key: 'ArrowRight' })
  expect(front()).not.toBe(before)
  expect(raf.pending()).toBe(0)
})

test('autoplay walks the tiles while on screen and stops for good once a person takes over', () => {
  mockMedia({ [REDUCE]: false })
  const observer = mockObserver()
  vi.useFakeTimers()
  render(<LineRack />)
  observer.show()
  act(() => vi.advanceTimersByTime(1500))
  expect(readout()).not.toHaveTextContent('rest')
  fireEvent.keyDown(rack(), { key: 'Escape' })
  act(() => vi.advanceTimersByTime(10_000))
  expect(readout()).toHaveTextContent('rest')
})

test('removes its frame on unmount', () => {
  mockMedia({ [REDUCE]: false })
  const raf = mockRaf()
  const { unmount } = render(<LineRack autoplay={false} />)
  fireEvent.keyDown(rack(), { key: 'ArrowRight' })
  expect(raf.pending()).toBe(1)
  unmount()
  expect(raf.pending()).toBe(0)
})

test('only closed outlines are filled, so an open line never hides what is behind it', () => {
  mockMedia({ [REDUCE]: false })
  const { container } = render(<LineRack autoplay={false} />)
  const open = [...container.querySelectorAll('path')].filter((path) => !path.getAttribute('d')!.endsWith('Z'))
  // Tile art is several strokes at once; every one of them must be unfilled too.
  expect(open.length).toBeGreaterThan(0)
  for (const path of open) expect((path as SVGPathElement).style.fill || path.getAttribute('fill')).toBe('none')
})
