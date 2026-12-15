import { act, render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { AnimatedCounter, formatCount } from '@/components/ui/animated-counter'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockRaf } from '../helpers/raf'

const visible = () => document.querySelector('[aria-hidden="true"]')!.textContent
const setup = (reduced = false) => {
  mockMedia({ '(prefers-reduced-motion: reduce)': reduced })
  return { raf: mockRaf(), screen: mockObserver() }
}
const run = (raf: ReturnType<typeof mockRaf>, start: number) => {
  for (let i = 0; i < 6; i++) act(() => raf.frame(start + i * 64))
}

test('formatCount handles suffix, locale and bad input', () => {
  expect(formatCount(10000, { suffix: '+' })).toBe('10,000+')
  expect(formatCount(100000, { locale: 'en-IN' })).toBe('1,00,000')
  expect(formatCount(NaN, {})).toBe('0')
  expect(formatCount(2.456, { decimals: 1 })).toBe('2.5')
})

test('counts up on screen and continues from there for a new value', () => {
  const { raf, screen } = setup()
  const { rerender } = render(<AnimatedCounter value={100} duration={0.2} />)
  expect(visible()).toBe('0')
  screen.show()
  run(raf, 0)
  expect(visible()).toBe('100')
  expect(raf.pending()).toBe(0)
  rerender(<AnimatedCounter value={200} duration={0.2} />)
  act(() => raf.frame(1000))
  expect(visible()).toBe('100')
  run(raf, 1064)
  expect(visible()).toBe('200')
})

test('reduced motion and the server show the final value', () => {
  const { raf, screen } = setup(true)
  render(<AnimatedCounter value={500} />)
  screen.show()
  expect(visible()).toBe('500')
  expect(raf.pending()).toBe(0)
  expect(renderToString(<AnimatedCounter value={10000} />)).toContain('10,000')
})

test('keeps digits a fixed width and stops on unmount', () => {
  const { raf, screen } = setup()
  const { container, unmount } = render(<AnimatedCounter value={5} />)
  expect(container.firstElementChild).toHaveClass('tabular-nums')
  screen.show()
  unmount()
  expect(raf.pending()).toBe(0)
})

test('a format with its own decimal places wins over the guessed ones', () => {
  expect(formatCount(1234.56, { decimals: 2, format: { maximumFractionDigits: 0 } })).toBe('1,235')
  expect(formatCount(5, { decimals: 0, format: { minimumFractionDigits: 2 } })).toBe('5.00')
})
