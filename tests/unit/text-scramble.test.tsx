import { act, fireEvent, render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { scrambleFrame, TextScramble } from '@/components/ui/text-scramble'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockRaf } from '../helpers/raf'

const visible = () => document.querySelector('[aria-hidden="true"]')!.textContent
const spoken = () => document.querySelector('.sr-only')!.textContent
const setup = (reduced = false) => {
  mockMedia({ '(prefers-reduced-motion: reduce)': reduced })
  return { raf: mockRaf(), screen: mockObserver() }
}

test('scrambleFrame reveals from the left and keeps spaces', () => {
  expect(scrambleFrame('ab', 1, () => 0, '#')).toBe('ab')
  expect(scrambleFrame('ab', 0.5, () => 0, '#')).toBe('a#')
  expect(scrambleFrame('a b', 0, () => 0, '#')).toBe('# #')
})

test('emoji and Indic scripts keep their grapheme count', () => {
  const text = '👨‍👩‍👧 नमस्ते'
  const count = (value: string) => [...new Intl.Segmenter().segment(value)].length
  expect(count(scrambleFrame(text, 0, () => 0, '#'))).toBe(count(text))
})

test('scrambles when it comes into view, then settles on the text', () => {
  const { raf, screen } = setup()
  render(<TextScramble text="Hello" duration={100} characters="#" />)
  expect(raf.pending()).toBe(0)
  screen.show()
  act(() => raf.frame(0))
  expect(visible()).toBe('#####')
  expect(spoken()).toBe('Hello')
  act(() => raf.frame(64))
  act(() => raf.frame(128))
  expect(visible()).toBe('Hello')
  expect(raf.pending()).toBe(0)
})

test('new text mid-run ends on the new text', () => {
  const { raf, screen } = setup()
  const { rerender } = render(<TextScramble text="Hello" duration={100} />)
  screen.show()
  act(() => raf.frame(0))
  rerender(<TextScramble text="World" duration={100} />)
  for (const time of [16, 80, 144, 208]) act(() => raf.frame(time))
  expect(visible()).toBe('World')
})

test('the hover trigger waits for the pointer', () => {
  const { raf, screen } = setup()
  render(<TextScramble text="Hi" trigger="hover" />)
  screen.show()
  expect(raf.pending()).toBe(0)
  fireEvent.pointerEnter(document.querySelector('span')!)
  expect(raf.pending()).toBe(1)
})

test('reduced motion shows the text and runs nothing', () => {
  const { raf, screen } = setup(true)
  render(<TextScramble text="Hello" />)
  screen.show()
  expect(visible()).toBe('Hello')
  expect(raf.pending()).toBe(0)
})

test('unmount stops the loop, and the server renders the text', () => {
  const { raf, screen } = setup()
  const { unmount } = render(<TextScramble text="Hello" />)
  screen.show()
  unmount()
  expect(raf.pending()).toBe(0)
  expect(screen.count()).toBe(0)
  expect(renderToString(<TextScramble text="Hello" />)).toContain('>Hello<')
})
