import { act, render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { CharacterReveal, splitText } from '@/components/ui/character-reveal'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

const units = () => [...document.querySelectorAll('[data-shown]')]
const shown = () => units().map((unit) => unit.getAttribute('data-shown'))

test('splitText keeps words together and emoji whole', () => {
  expect(splitText('hi yo', 'character')).toEqual([['h', 'i'], ['y', 'o']])
  expect(splitText('hi yo', 'word')).toEqual([['hi'], ['yo']])
  expect(splitText('👨‍👩‍👧', 'character')).toEqual([['👨‍👩‍👧']])
})

test('hides until on screen, then reveals in order', () => {
  mockMedia({})
  const screen = mockObserver()
  render(<CharacterReveal text="hi" stagger={0.1} />)
  expect(shown()).toEqual(['false', 'false'])
  screen.show()
  expect(shown()).toEqual(['true', 'true'])
  expect((units()[1] as HTMLElement).style.transitionDelay).toBe('0.1s')
  screen.show(false)
  expect(shown()).toEqual(['true', 'true'])
})

test('once={false} hides again when it leaves', () => {
  mockMedia({})
  const screen = mockObserver()
  render(<CharacterReveal text="a" once={false} />)
  screen.show()
  screen.show(false)
  expect(shown()).toEqual(['false'])
})

test('screen readers get the whole sentence', () => {
  mockMedia({})
  render(<CharacterReveal text="hi yo" />)
  expect(document.querySelector('.sr-only')).toHaveTextContent('hi yo')
})

test('visible with reduced motion, without an observer, and on the server', async () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  mockObserver()
  const { unmount } = render(<CharacterReveal text="hi" />)
  expect(shown()).toEqual(['true', 'true'])
  unmount()

  mockMedia({})
  vi.stubGlobal('IntersectionObserver', undefined)
  render(<CharacterReveal text="hi" />)
  await act(async () => {})
  expect(shown()).toEqual(['true', 'true'])
  expect(renderToString(<CharacterReveal text="hi" />)).not.toContain('data-shown="false"')
})

test.each(['これは長い日本語の文章です。折り返す必要があります。', 'ภาษาไทยไม่มีการเว้นวรรคระหว่างคำ'])('%s can wrap, and gains no spaces', (text) => {
  expect(splitText(text, 'word').length).toBeGreaterThan(3)
  expect(splitText(text, 'word').flat().join('')).toBe(text)
  mockMedia({})
  render(<CharacterReveal text={text} />)
  expect(document.querySelector('[aria-hidden="true"]')!.textContent).toBe(text)
})

test('punctuation stays with its word', () => {
  expect(splitText('こんにちは。', 'word')).toEqual([['こんにちは。']])
})

test('joined scripts such as Arabic keep each word whole', () => {
  expect(splitText('مرحبا بالعالم', 'character')).toEqual([['مرحبا'], ['بالعالم']])
})
